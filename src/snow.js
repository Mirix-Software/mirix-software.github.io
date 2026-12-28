// The snow of phencord.com: pieces that fall, and lying snow that the mouse sweeps away and that grows again.
// All numbers are those of docs/site/snow.js in Phencord, so both sites snow alike. Nothing here touches the page.

const TURN = Math.PI * 2;
const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

// ---------- Falling snow ----------

/** Outlines of the pieces. Each pair is the direction of a side and how near it is to the middle. */
const SHARD = [[0.074, 2.122], [-1.062, 0], [-0.817, -1.046], [0.443, -1.654], [1.145, -0.462], [1.018, 0.371]];
const CHIP = [[0.567, 1.559], [-0.708, 1.331], [-1.034, 0.072], [-0.266, -1.895], [0.98, -0.766], [0.985, 0.138]];
const CRUMB = [[-0.149, 1.414], [-0.967, 0.559], [-0.952, -0.424], [-0.056, -1.617], [0.67, -1.161], [0.957, 0.033], [0.836, 0.865]];
/** `half` is half the size in points, `speed` is points a second. The nearer, the larger and the faster. */
export const KINDS = [
  { half: 1.7, speed: 17, sides: SHARD }, { half: 2, speed: 22, sides: CHIP }, { half: 2.3, speed: 26, sides: CRUMB },
  { half: 2.6, speed: 31, sides: SHARD }, { half: 2.9, speed: 35, sides: CHIP }, { half: 3.2, speed: 40, sides: CRUMB }
];
const COLOR = [240, 246, 255];
/** Flakes of a kind on a million square points, and the most of them on a huge screen */
const CROWD = 20, MOST_OF_A_KIND = 130;
/** The place of a flake depends on the size of the field, so the field grows in steps */
const STEP = 64;
/** Points to the side for every point down */
const WIND = 0.12;
/** A flake goes round a point on a short arm: its length in seconds of the fall, and the seconds of a turn */
const ARM = [0.2, 0.34], TURN_TIME = [8, 14];
const GOLDEN = 0.618033988749895;
/** Pixels of the picture of a piece for a point */
export const PICTURE_SCALE = 2;

const MASK = 0xFFFFFFFFFFFFFFFFn;

/** A number from 0 to 1 that is always the same for the same two. */
function dice(a, b) {
  let x = (BigInt(a) * 0x9E3779B97F4A7C15n + BigInt(b) * 0xD1B54A32D192ED03n) & MASK;
  x = ((x ^ (x >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
  x = ((x ^ (x >> 27n)) * 0x94D049BB133111EBn) & MASK;
  return Number((x ^ (x >> 31n)) >> 40n) / 16777216;
}

/** All flakes of a field. Where each of them is at any time, `flakeAt` tells. */
export function snowfall(width, height, density = 1) {
  const wide = Math.ceil(width / STEP) * STEP, high = Math.ceil(height / STEP) * STEP;
  const pick = ([from, to], part) => from + (to - from) * part;
  return KINDS.flatMap(({ half, speed }, kind) => {
    const out = speed * ARM[1] + half, way = high + 2 * out, left = -out - WIND * (high + out), span = wide + out + WIND * out - left;
    const part = Math.max(1e6 / (CROWD * density * way), span / MOST_OF_A_KIND), ofKind = BigInt(kind) << 32n;
    return Array.from({ length: Math.ceil(span / part) }, (_, number) => {
      const name = ofKind | BigInt(number), arm = speed * pick(ARM, dice(name, 2n)), angle = TURN * dice(name, 3n);
      return {
        kind, x: left + (number + dice(name, 4n)) * part, arm: [arm * Math.cos(angle), arm * Math.sin(angle)], out, way, time: way / speed,
        // The golden ratio keeps neighbours far from each other, and they never fall in rows
        start: (dice(ofKind, 0n) + 0.03 * dice(name, 1n) + number * GOLDEN) % 1,
        turnTime: pick(TURN_TIME, dice(name, 5n)), turn: dice(name, 6n), side: number % 2 ? -1 : 1
      };
    });
  });
}

export function flakeAt(flake, time) {
  const angle = flake.side * TURN * ((flake.turn + time / flake.turnTime) % 1), sin = Math.sin(angle), cos = Math.cos(angle), [right, down] = flake.arm;
  const y = ((flake.start + time / flake.time) % 1) * flake.way - flake.out - (right * sin + down * cos);
  return { x: flake.x - (right * cos - down * sin) + WIND * y, y, sin, cos };
}

/** How much of a pixel of the size `pixel` a piece covers. */
function cover({ sides }, x, y, pixel) {
  const there = sides.reduce((sum, [right, down]) => sum + Math.max(x * right + y * down, 0) ** 7, 0) ** (1 / 7);
  return there < 1e-3 ? 1 : clamp(Math.hypot(x, y) * (1 / there - 1) / pixel + 0.5, 0, 1);
}

/** The pixels of a piece with a clear border around it, so it stays soft however it is turned. */
export function pictureOf(kind) {
  const half = kind.half * PICTURE_SCALE, side = Math.ceil(half * 2) + 2, picture = new ImageData(side, side);
  for (let at = 0; at < side * side; at++) {
    const [x, y] = [at % side, Math.floor(at / side)].map((place) => (place + 0.5 - side / 2) / half);
    picture.data.set([...COLOR, Math.round(cover(kind, x, y, 1 / half) * 255)], at * 4);
  }
  return picture;
}

// ---------- Lying snow ----------

/** Seconds from a bare place to full snow */
export const TIME_TO_GROW = 14;
/** Places with their own depth on a point, and how fast steep snow slides down between them */
const PLACES = 2, SLIDE = 3;
/** The mouse takes snow so far around itself, everything in the inner part of that, and from so far above and below */
const BRUSH = 18, BARE = 0.3, REACH = 3;
/** A smaller difference of depths cannot be seen */
const ALIKE = 1 / 112;
const MOST_GRAINS = 90, SNOW_OF_A_GRAIN = 5, GRAVITY = 300;
/** What a grain takes over from the speed of the mouse */
const PUSH = 0.16, FASTEST_PUSH = 90;

const growth = (depth) => Math.sqrt(Math.max(1 - depth, 0));
/** What a depth becomes after a part of the time to grow: quick at first, slower and slower then. */
const grown = (depth, part) => 1 - Math.max(growth(depth) - part, 0) ** 2;

/** How deep the snow is in every place, from 0 to 1, and the grains that fall off it. */
export class LyingSnow {
  /** `places` stay empty while the snow is equally deep everywhere. */
  constructor(seed) {
    Object.assign(this, { depth: 0, places: [], grains: [], state: (seed | 1) >>> 0 });
  }

  get isFull() {
    return !this.places.length && this.depth >= 1;
  }

  fill() {
    Object.assign(this, { depth: 1, places: [], grains: [] });
  }

  /** `x` goes from 0 to `width`, the width of the snow now. */
  depthAt(x, width) {
    if (!(x >= 0 && x < width)) return 0;
    return this.places.length ? this.places[Math.trunc((x / width) * this.places.length)] : this.depth;
  }

  grow(seconds) {
    if (!(seconds > 0)) return;
    const part = seconds / TIME_TO_GROW;
    this.depth = grown(this.depth, part);
    if (!this.places.length) return;
    this.places = this.places.map((depth) => grown(depth, part));
    this.slide(seconds);
    if (this.places.every((depth) => depth === this.depth)) this.places = [];
  }

  /** The edges of a hole slide down a little to both sides. */
  slide(seconds) {
    const { places } = this, last = places.length - 1, way = SLIDE * PLACES * PLACES * seconds;
    const rounds = clamp(Math.ceil(way / 0.25), 1, 40), part = Math.min(way / rounds, 0.25);
    for (let round = 0; round < rounds; round++) {
      let before = places[0];
      for (let place = 0; place <= last; place++) {
        const here = places[place], next = places[Math.min(place + 1, last)];
        places[place] = here + part * (before - here + (next - here));
        before = here;
      }
    }
  }

  /** How much depth the fastest place wins or loses in a second. */
  get pace() {
    const { places } = this, fast = 2 / TIME_TO_GROW;
    if (!places.length) return fast * growth(this.depth);
    return places.reduce((fastest, here, place) => {
      const [before, next] = [places[place - 1] ?? here, places[place + 1] ?? here];
      return Math.max(fastest, Math.abs(fast * growth(here) + SLIDE * PLACES * PLACES * (before - here + (next - here))));
    }, 0);
  }

  /** Lets the grains fall. */
  fall(seconds) {
    for (const grain of this.grains) {
      grain.speedY += GRAVITY * seconds;
      grain.x += grain.speedX * seconds;
      grain.y += grain.speedY * seconds;
      grain.alpha -= grain.fades * seconds;
    }
    this.grains = this.grains.filter(({ alpha }) => alpha > 0);
  }

  /** The mouse went from one point to another in so many seconds. `shapeAt` says how low the ground is at `x` and how high full snow is there. */
  sweep([fromX, fromY], [toX, toY], seconds, width, shapeAt) {
    const wayX = toX - fromX, wayY = toY - fromY, steps = clamp(Math.ceil(Math.hypot(wayX, wayY) / 3), 1, 2000);
    const push = [wayX, wayY].map((way) => clamp((way / Math.max(seconds, 1 / 240)) * PUSH, -FASTEST_PUSH, FASTEST_PUSH));
    let isSwept = false;
    for (let step = 1; step <= steps; step++) {
      const x = fromX + (wayX * step) / steps, y = fromY + (wayY * step) / steps, [ground, height] = shapeAt(x);
      const top = height * Math.max(...[-0.8, 0, 0.8].map((side) => this.depthAt(x + side * BRUSH, width)));
      if (top > 0 && y >= ground - top - REACH && y <= ground + REACH && this.brush(x, push, width, shapeAt)) isSwept = true;
    }
    return isSwept;
  }

  brush(middle, [pushX, pushY], width, shapeAt) {
    this.fit(width);
    const { places } = this, one = width / places.length;
    let loose = 0, isTaken = false;
    for (let place = 0; place < places.length; place++) {
      const x = (place + 0.5) * one, depth = places[place], away = clamp((Math.abs(x - middle) / BRUSH - BARE) / (1 - BARE), 0, 1);
      const left = Math.min(depth, away * away * (3 - 2 * away));
      // Nothing at all stays right under the mouse, the rests would come back as dots
      if (depth <= 0 || (left > 0 && depth - left < ALIKE)) continue;
      places[place] = left;
      isTaken = true;
      const [ground, height] = shapeAt(x);
      loose += (depth - left) * height * one;
      while (loose > SNOW_OF_A_GRAIN * this.random() * 2 && this.grains.length < MOST_GRAINS) {
        loose -= SNOW_OF_A_GRAIN;
        this.grains.push({
          x, y: ground - height * (left + (depth - left) * this.random()), radius: 0.6 + 1.3 * this.random() * this.random(), alpha: 1,
          speedX: pushX * (0.4 + this.random()) + 44 * (this.random() - 0.5), speedY: pushY * 0.3 - 46 * this.random(), fades: 1.1 + 0.9 * this.random()
        });
      }
    }
    return isTaken;
  }

  /** Gives every place its own depth, as many places as the width needs now. */
  fit(width) {
    const count = clamp(Math.round(width * PLACES), 1, 8192);
    if (this.places.length === count) return;
    this.places = Array.from({ length: count }, (_, place) => this.depthAt((place + 0.5) / count, 1));
  }

  random() {
    let { state } = this;
    state = (state ^ (state << 13)) >>> 0;
    state = (state ^ (state >>> 17)) >>> 0;
    this.state = state = (state ^ (state << 5)) >>> 0;
    return (state >>> 8) / 16777216;
  }
}

// ---------- The look of lying snow ----------

/** Growing snow is so much higher and lower in places, it gets flat again when it is full */
const UNEVEN = 0.3;
/** Drips come out from behind the edge when the snow is deeper than this */
const DRIPS = 0.2;
/** So far the snow reaches over the edge, no gap is seen between them */
const OVERLAP = 0.4;

/** From -1 to 1, with a hill about every length of 1. Always the same, and another one for every kind. */
function noise(x, kind) {
  const first = Math.floor(x), part = x - first;
  const height = (number) => {
    let d = Math.imul((number + Math.imul(kind, 7919)) ^ 0x9E3779B9, 0x85EBCA6B);
    d = Math.imul(d ^ (d >>> 13), 0xC2B2AE35);
    return ((d ^ (d >>> 16)) >>> 8) / 16777216;
  };
  const here = height(first);
  return (here + (height(first + 1) - here) * part * part * (3 - 2 * part)) * 2 - 1;
}

/** Snow with an outline, and how it looks while there is less of it: a thin layer first, then hills, then drips. */
export class Look {
  /** `outline` is a closed line of points, `groundAt` says how low the box under the snow is at `x`. */
  constructor(outline, width, groundAt, seed) {
    const count = Math.round(width * PLACES), one = width / count, hill = clamp(width / 7, 9, 64);
    this.columns = Array.from({ length: count }, (_, column) => ({ x: (column + 0.5) * one, crest: Infinity, foot: -Infinity }));
    outline.forEach((from, index) => {
      const to = outline[(index + 1) % outline.length], [left, right] = from[0] < to[0] ? [from, to] : [to, from];
      for (let column = Math.max(Math.ceil(left[0] / one - 0.5), 0); column < count && this.columns[column].x <= right[0]; column++) {
        const place = this.columns[column], y = left[1] + ((right[1] - left[1]) * (place.x - left[0])) / (right[0] - left[0] || 1);
        place.crest = Math.min(place.crest, y);
        place.foot = Math.max(place.foot, y);
      }
    });
    this.columns = this.columns.filter(({ crest }) => crest < Infinity);
    for (const place of this.columns) {
      place.ground = Math.max(groundAt(place.x) + OVERLAP, place.crest);
      // On a round corner the outline ends a bit above the box
      place.foot = Math.max(place.foot, place.ground);
      place.uneven = clamp(0.78 * noise(place.x / hill + seed, 0) + 0.4 * noise(place.x / (hill * 0.37) + seed, 1), -1, 1) * UNEVEN;
    }
    this.deepest = Math.max(...this.columns.map(({ foot, ground }) => foot - ground));
    this.top = Math.floor(Math.min(...this.columns.map(({ crest }) => crest))) - 1;
    this.bottom = Math.ceil(Math.max(...this.columns.map(({ foot }) => foot))) + 1;
    this.one = one;
  }

  /** How low the ground is at `x`, and how high the full snow is there. */
  shapeAt(x) {
    const { columns, one } = this, { ground, crest } = columns[clamp(Math.round((x - columns[0].x) / one), 0, columns.length - 1)];
    return [ground, ground - crest];
  }

  /** Draws the snow into a canvas that begins at `top` and ends at `bottom`. `shade` is a picture one pixel wide with the colors of the snow. */
  draw(context, sharpness, shade, depthAt) {
    const { columns, one, top, bottom, deepest } = this, scale = shade.height / (bottom - top);
    const now = columns.map(({ x, crest, foot, ground, uneven }) => {
      const depth = depthAt(x), up = depth + uneven * depth * (1 - depth);
      // So much of the longest drip is still behind the edge
      const behind = deepest * (1 - Math.max((depth - DRIPS) / (1 - DRIPS), 0));
      return [x, ground - (ground - crest) * up, ground + Math.max(foot - ground - behind, 0)];
    });
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    context.setTransform(sharpness, 0, 0, sharpness, 0, -top * sharpness);
    context.fillStyle = '#fff';
    context.beginPath();
    for (const [x, crest] of now) context.lineTo(x, crest);
    for (const [x, , foot] of [...now].reverse()) context.lineTo(x, foot);
    context.fill();
    // Thin snow has all colors of the full one. Every column reaches under the next one, so nothing shows between them
    context.globalCompositeOperation = 'source-atop';
    now.forEach(([x, crest, foot], index) => {
      if (foot - crest < 0.01) return;
      const full = columns[index];
      context.drawImage(shade, 0, (full.crest - top) * scale, 1, Math.max(full.foot - full.crest, 0.1) * scale, x - one / 2, crest - 1, one * 3, foot - crest + 2);
    });
    context.globalCompositeOperation = 'source-over';
  }
}

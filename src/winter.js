// The New Year look, December 15 to January 14: snow that falls, lies and is swept by the mouse, a garland of eyes, a tree,
// and snowballs that fly where you click.
import { COLORS, EYES, MOUTH, edgeAt, random, snowCap, wire } from './shapes.js';
import { KINDS, Look, LyingSnow, PICTURE_SCALE, flakeAt, pictureOf, snowfall } from './snow.js';

const LAMPS = [['back', COLORS.amber], ['spark', COLORS.lime], ['x', COLORS.pink], ['i', '#fff'], ['play', COLORS.lilac]];
const FLIGHT_MS = 460, MELT_AFTER_MS = 1700, MELT_MS = 900, NEW_BALL_MS = 2600;
/** More of them at once would hide the page */
const MOST_SPLASHES = 6;
/** So high above the tile is the middle of the lowest snowballs, as in the styles */
const PILE_ABOVE_TILE = 28;

const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const between = (from, to) => from + Math.random() * (to - from);

function element(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content.firstElementChild;
}

/** Puts on the New Year look and returns the function that takes it off. */
export function dress() {
  const balls = pile(), parts = [garland(), tree(), balls, snow(balls)].filter(Boolean);
  const layer = document.body.appendChild(element('<div class="splashes" aria-hidden="true"></div>'));

  const click = (event) => {
    if (event.target.closest('a, button, summary, input, label, .lamp') || String(getSelection())) return;
    if (layer.childElementCount >= MOST_SPLASHES) return;
    throwBall(layer, balls, event.pageX, event.pageY, () => parts.forEach((part) => part.hit?.(event.pageX, event.pageY)));
  };
  document.addEventListener('click', click);
  return () => {
    document.removeEventListener('click', click);
    layer.remove();
    parts.forEach((part) => part.remove());
  };
}

function onResize(target, draw) {
  const observer = new ResizeObserver(draw);
  observer.observe(target);
  return () => observer.disconnect();
}

/** Where the middle of an element is on the page. */
function middleOf(target) {
  const { left, top, width, height } = target.getBoundingClientRect();
  return [left + scrollX + width / 2, top + scrollY + height / 2, width, height];
}

// ---------- Garland ----------

function garland() {
  const root = document.body.appendChild(element('<div class="garland" aria-hidden="true"></div>'));
  let step = 0;
  const twinkle = () => {
    // One lamp of seven is dim, and the dim place walks along the wire
    step += 1;
    root.querySelectorAll('.lamp').forEach((lamp, index) => lamp.classList.toggle('dim', (index + step) % 7 === 0));
  };
  const swing = (lamp, force) => {
    if (lessMotion.matches) return;
    lamp.animate({ rotate: [0, 26, -17, 10, -5, 0].map((angle) => `${angle * force}deg`) }, { duration: 1500, easing: 'ease-in-out' });
  };
  const unwatch = onResize(document.documentElement, () => {
    const width = document.documentElement.clientWidth;
    if (root.dataset.width === String(width)) return;
    root.dataset.width = width;
    const next = random(5), { d, hooks } = wire(width, Math.max(7, Math.round(width / 66)));
    root.innerHTML = `<svg width="${width}" height="60"><path d="${d}"/></svg>` + hooks.map(([x, y], index) => {
      const [eye, color] = LAMPS[index % LAMPS.length], [middleX, middleY] = EYES[eye].middle;
      return `<i class="lamp" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--turn:${((next() - 0.5) * 26).toFixed(0)}deg;--color:${color}">`
        + `<svg viewBox="-26 -6 52 58"><rect x="-6.5" y="-3" width="13" height="12" rx="3.5"/><path d="${EYES[eye].d}" transform="translate(0 27) scale(.62) translate(${-middleX} ${-middleY})"/></svg></i>`;
    }).join('');
    twinkle();
  });
  const press = ({ target }) => {
    const lamp = target.closest('.lamp');
    if (!lamp) return;
    lamp.classList.toggle('off');
    swing(lamp, 0.7);
  };
  root.addEventListener('click', press);
  const timer = lessMotion.matches ? 0 : setInterval(() => document.hidden || twinkle(), 1100);
  return {
    hit(x, y) {
      for (const lamp of root.querySelectorAll('.lamp')) {
        const [lampX, lampY] = middleOf(lamp), distance = Math.hypot(lampX - x, lampY - y);
        if (distance < 170) swing(lamp, (lampX < x ? -1.6 : 1.6) * (1 - distance / 170));
      }
    },
    remove() {
      clearInterval(timer);
      unwatch();
      root.remove();
    }
  };
}

// ---------- The tree and the snowballs ----------

/** The tree has the face of the studio: the letters I and X and the grin. The spark is its star. */
function tree() {
  const place = document.querySelector('[data-tree]');
  if (!place) return null;
  const tiers = [[82, 66, 56, '#118b7d', '#066c60'], [33, 47, 48, '#17a090', '#0b8273'], [0, 30, 32, '#1fb5a2', '#129484']];
  const root = place.appendChild(element(`<svg class="tree" viewBox="-76 -28 152 181" aria-hidden="true">
    ${tiers.map(([top, half, height, light, dark], index) => {
      const shape = `d="M0 ${top}L${half} ${top + height}L${-half} ${top + height}Z" stroke-width="15" stroke-linejoin="round"`;
      return `<linearGradient id="tier${index}" x2="0" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
        <path ${shape} transform="translate(0 6)" fill="#eef5ff" stroke="#eef5ff"/><path ${shape} fill="url(#tier${index})" stroke="url(#tier${index})"/>`;
    }).join('')}
    <g class="face" transform="translate(-24.5 48.5) scale(.49)" fill="#fff"><g class="eyes"><path d="${EYES.i.d}"/><path d="${EYES.x.d}"/></g></g>
    <path d="${MOUTH}" transform="translate(-30 66) scale(.6)" fill="#fff"/>
    <radialGradient id="star"><stop stop-color="${COLORS.lime}" stop-opacity=".62"/><stop offset=".45" stop-color="${COLORS.lime}" stop-opacity=".17"/><stop offset="1" stop-color="${COLORS.lime}" stop-opacity="0"/></radialGradient>
    <circle class="shine" cy="-10" r="52" fill="url(#star)"/><path d="${EYES.spark.d}" transform="translate(0 -10) scale(.6) translate(-67.6 -23.6)" fill="${COLORS.lime}"/></svg>`));
  return {
    hit(x, y) {
      const [treeX, treeY, width, height] = middleOf(root);
      if (lessMotion.matches || Math.abs(treeX - x) > width / 2 || Math.abs(treeY - y) > height / 2) return;
      root.animate({ rotate: ['0deg', '4deg', '-3deg', '1.6deg', '0deg'] }, { duration: 900, easing: 'ease-out' });
    },
    remove: () => root.remove()
  };
}

function pile() {
  const place = document.querySelector('[data-pile]');
  if (!place) return null;
  // The upper ones go first
  const sizes = [[0, -68, 19], [-19, -34, 19], [20, -34, 19.5], [-38, 0, 20], [38, 1, 21], [0, 1, 19]];
  const root = place.appendChild(element(`<div class="pile" aria-hidden="true">${
    sizes.map(([x, y, radius]) => `<i class="ball" style="left:${x - radius}px;top:${y - radius}px;width:${radius * 2}px"></i>`).join('')}</div>`));
  return {
    place,
    /** The balls lie on the snow, without it they go down to the tile. `depthAt` tells how deep it is so far from the middle of the pile. */
    settle(depthAt) {
      sizes.forEach(([x, y, radius], index) => {
        // An upper ball stands on all balls below, so it goes down with the snow under all of them
        const wide = radius - y * 0.55, depth = [-0.8, -0.4, 0, 0.4, 0.8].reduce((sum, side) => sum + depthAt(x + side * wide) / 5, 0);
        root.children[index].style.translate = `0 ${(Math.min(PILE_ABOVE_TILE - y - radius, 7.5) * (1 - depth)).toFixed(2)}px`;
      });
    },
    /** Takes a ball away and returns where it was. */
    take() {
      const ball = [...root.children].find((candidate) => !candidate.classList.contains('gone'));
      if (!ball) return null;
      const [x, y] = middleOf(ball);
      ball.classList.add('gone');
      setTimeout(() => ball.classList.remove('gone'), NEW_BALL_MS);
      return y > scrollY && y < scrollY + innerHeight ? [x, y] : null;
    },
    remove: () => root.remove()
  };
}

// ---------- A snowball ----------

function throwBall(layer, balls, x, y, land) {
  const from = balls?.take() ?? [scrollX + innerWidth / 2, scrollY + innerHeight + 30];
  const hit = () => {
    splash(layer, x, y);
    land();
  };
  if (lessMotion.matches) return hit();
  const ball = layer.appendChild(element('<i class="ball" style="left:-20px;top:-20px;width:40px"></i>'));
  const arc = Math.min(180, 60 + Math.abs(from[0] - x) * 0.2);
  // It flies towards the glass, so it grows and speeds up
  const way = Array.from({ length: 13 }, (_, index) => {
    const t = index / 12;
    return [from[0] + (x - from[0]) * t, from[1] + (y - from[1]) * t - arc * 4 * t * (1 - t), 1 + 2.4 * t ** 2];
  });
  ball.animate({ translate: way.map(([left, top]) => `${left}px ${top}px`), scale: way.map(([, , size]) => size) }, { duration: FLIGHT_MS }).onfinish = () => {
    ball.remove();
    hit();
  };
}

let made = 0;

function splash(layer, x, y) {
  made += 1;
  const size = Math.min(230, Math.max(150, innerWidth * 0.16)), id = `ball${made}`, turn = Math.PI * 2;
  const around = (count, distance, radius, more = () => '') => Array.from({ length: count }, (_, index) => {
    const angle = ((index + between(-0.4, 0.4)) / count) * turn, far = distance();
    return `<circle cx="${(Math.cos(angle) * far).toFixed(1)}" cy="${(Math.sin(angle) * far).toFixed(1)}" r="${radius().toFixed(1)}"${more()}/>`;
  }).join('');
  const lumps = `<circle r="92"/>${around(21, () => between(85, 94), () => between(13, 26))}`;
  // The face of Together is stamped through the snow
  const stamp = (left, top) => `<g transform="translate(${left} ${top}) rotate(-9) scale(1.12) translate(-50 -47)">${[EYES.play.d, EYES.back.d, MOUTH].map((d) => `<path d="${d}"/>`).join('')}</g>`;
  const mask = (name, content) => `<mask id="${id}${name}" x="-200" y="-200" width="400" height="400" maskUnits="userSpaceOnUse"><path fill="#fff" d="M-200-200h400v400h-400z"/>${content}</mask>`;
  const root = layer.appendChild(element(`<div class="splash" style="left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px">
    <svg class="dust" viewBox="-150 -150 300 300"><g fill="#eef5ff">${around(80, () => between(98, 118) + Math.random() ** 2 * 62, () => between(0.6, 3.4), () => ` opacity="${between(0.45, 1).toFixed(2)}"`)}</g><g fill="#dbe8fa">${around(9, () => between(118, 150), () => between(3.5, 8.5))}</g></svg>
    <svg class="lump" viewBox="-150 -150 300 300"><defs><radialGradient id="${id}light" gradientUnits="userSpaceOnUse" cx="-26" cy="-34" r="150"><stop offset=".3" stop-color="#fff"/><stop offset=".78" stop-color="#e4eefb"/><stop offset="1" stop-color="#c9dbf4"/></radialGradient>
      <clipPath id="${id}shape">${lumps}</clipPath>${mask('deep', stamp(0, 0))}${mask('top', stamp(1.6, 4.5))}</defs>
      <g mask="url(#${id}deep)"><g fill="#b4c9ea" transform="translate(1.5 5)">${lumps}</g></g>
      <g mask="url(#${id}top)"><g fill="url(#${id}light)">${lumps}</g><g fill="#cddef6" clip-path="url(#${id}shape)">${around(30, () => Math.sqrt(Math.random()) * 92, () => between(2, 8), () => ` opacity="${between(0.25, 0.65).toFixed(2)}"`)}</g></g></svg></div>`));
  const [dust, lump] = root.children;
  if (!lessMotion.matches) {
    const melting = { delay: MELT_AFTER_MS, duration: MELT_MS, easing: 'ease-in' };
    lump.animate({ scale: ['1.12', '1.07 .92', '1'] }, { duration: 220, easing: 'ease-out' });
    dust.animate({ scale: [0.5, 1], opacity: [0, 1, 1] }, { duration: 340, easing: 'cubic-bezier(.1, .8, .3, 1)' });
    dust.animate({ translate: ['0 0', `0 ${size * 0.16}px`] }, melting);
    lump.animate({ transform: ['none', `translateY(${size * 0.13}px) scale(.97, 1.09)`] }, melting);
  }
  root.animate({ opacity: [1, 1, 0] }, { delay: MELT_AFTER_MS, duration: MELT_MS, fill: 'forwards' }).onfinish = () => root.remove();
  for (const face of document.querySelectorAll('svg.face')) {
    const [faceX, faceY, width, height] = middleOf(face);
    if (Math.abs(faceX - x) > width / 2 || Math.abs(faceY - y) > height / 2) continue;
    face.classList.add('hurt');
    setTimeout(() => face.classList.remove('hurt'), MELT_AFTER_MS + MELT_MS);
  }
}

// ---------- Snow ----------

/** A display faster than this gets every second or third picture, the snow looks the same */
const SHORTEST_FRAME_MS = 9.5;
/** Lying snow is drawn again when its fastest place has won or lost so much depth, a fifth of a point */
const UNSEEN = 1 / 200;

/** Flakes in front of the page, they melt before texts and pictures. And snow on the tiles: the mouse or a finger sweeps it away, and it grows again. */
function snow(balls) {
  const canvas = document.body.appendChild(element('<canvas class="snow" aria-hidden="true"></canvas>')), context = canvas.getContext('2d');
  const drifts = [...document.querySelectorAll('.slot')].map((slot, index) => drift(slot, index, balls));
  const pictures = KINDS.map((kind) => {
    const pixels = pictureOf(kind), picture = Object.assign(document.createElement('canvas'), { width: pixels.width, height: pixels.height });
    picture.getContext('2d').putImageData(pixels, 0, 0);
    return picture;
  });
  let flakes = [], field = '', shelters = [], sharpness = 1, frame = 0, last = 0, time = 0;

  const measure = () => {
    sharpness = Math.min(devicePixelRatio, 2);
    const [width, height] = [innerWidth, innerHeight].map((side) => Math.round(side * sharpness));
    // Even the same size would clear the canvas
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    shelters = [...document.querySelectorAll('.about, .shot, .logo, nav, .text, .parts img, .other, footer')].map((target) => {
      const { left, top, right, bottom } = target.getBoundingClientRect();
      return [left - 6, top + scrollY - 6, right + 6, bottom + scrollY + 6];
    });
    // It snows on the whole screen, and the window shows a part of that. So no flake jumps when the window changes its size
    const density = matchMedia('(pointer: coarse), (max-width: 640px)').matches ? 0.55 : 1;
    const size = [Math.max(innerWidth, screen.width), Math.max(innerHeight, screen.height), density];
    if (field === String(size)) return;
    field = String(size);
    flakes = snowfall(...size).map((flake) => ({ ...flake, shown: 0 }));
  };

  const drawFlakes = (seconds) => {
    const scale = sharpness / PICTURE_SCALE;
    for (const flake of flakes) {
      const { x, y, sin, cos } = flakeAt(flake, time), picture = pictures[flake.kind], half = picture.width / 2;
      if (x < -half || y < -half || x > innerWidth + half || y > innerHeight + half) continue;
      const isHidden = shelters.some(([left, top, right, bottom]) => x > left && x < right && y + scrollY > top && y + scrollY < bottom);
      flake.shown += ((isHidden ? 0 : 1) - flake.shown) * Math.min(1, seconds * 9);
      if (flake.shown < 0.02) continue;
      context.globalAlpha = flake.shown;
      context.setTransform(cos * scale, sin * scale, -sin * scale, cos * scale, x * sharpness, y * sharpness);
      context.drawImage(picture, -half, -half);
    }
  };

  const draw = (now) => {
    frame = requestAnimationFrame(draw);
    if (now - last < SHORTEST_FRAME_MS) return;
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;
    time += seconds;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    drawFlakes(seconds);
    context.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    for (const lying of drifts) lying.live(now, seconds, context);
  };

  /** With less motion nothing falls, and the lying snow is full and still. */
  const start = () => {
    cancelAnimationFrame(frame);
    canvas.hidden = lessMotion.matches;
    if (lessMotion.matches) for (const lying of drifts) lying.fill();
    else frame = requestAnimationFrame(draw);
  };

  // Where the mouse and every finger were
  const trail = new Map();
  const sweep = (id, { clientX, clientY }, now) => {
    const from = trail.get(id);
    trail.set(id, { x: clientX, y: clientY, now });
    if (from && !lessMotion.matches) for (const lying of drifts) lying.sweep(from, trail.get(id));
  };
  const fingers = (act) => (event) => [...event.changedTouches].forEach((touch) => act(touch.identifier, touch, event.timeStamp));
  const lift = fingers((id) => trail.delete(id)), forgetMouse = () => trail.delete('mouse');
  const listeners = [
    [window, 'pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const moves = event.getCoalescedEvents?.() ?? [];
      for (const move of moves.length ? moves : [event]) sweep('mouse', move, move.timeStamp);
    }],
    [window, 'pointerout', (event) => event.relatedTarget || forgetMouse()], [window, 'blur', forgetMouse],
    [window, 'touchstart', fingers(sweep)], [window, 'touchmove', fingers(sweep)], [window, 'touchend', lift], [window, 'touchcancel', lift],
    [window, 'resize', () => [measure, ...drifts.map(({ measure }) => measure)].forEach((again) => again())], [lessMotion, 'change', start]
  ];
  for (const [target, name, act] of listeners) target.addEventListener(name, act, { passive: true });
  const unwatch = onResize(document.body, measure);
  start();
  return {
    remove() {
      cancelAnimationFrame(frame);
      unwatch();
      for (const [target, name, act] of listeners) target.removeEventListener(name, act);
      for (const lying of drifts) lying.remove();
      canvas.remove();
    }
  };
}

/** Snow on the upper edge of a tile. The snowballs lie on the snow of the first one. */
function drift(slot, index, balls) {
  const canvas = slot.appendChild(element('<canvas class="cap" aria-hidden="true"></canvas>')), context = canvas.getContext('2d');
  const shade = Object.assign(document.createElement('canvas'), { width: 1, height: 128 }), paint = shade.getContext('2d');
  const colors = paint.createLinearGradient(0, 0, 0, shade.height);
  colors.addColorStop(0.2, '#fff');
  colors.addColorStop(1, '#c9dbf6');
  paint.fillStyle = colors;
  paint.fillRect(0, 0, 1, shade.height);
  const lying = new LyingSnow((index + 1) * 2654435761), seed = [91, 135, 57][index % 3];
  let look, width = 0, sharpness = 0, grownAt = performance.now(), wait = 0;

  const draw = () => {
    look.draw(context, sharpness, shade, (x) => lying.depthAt(x, width));
    wait = lying.isFull ? Infinity : UNSEEN / lying.pace;
    if (index || !balls) return;
    const middle = balls.place.getBoundingClientRect().left - slot.getBoundingClientRect().left;
    balls.settle((x) => lying.depthAt(middle + x, width));
  };
  const measure = () => {
    const size = [slot.getBoundingClientRect().width, Math.min(devicePixelRatio, 3)];
    if (size[0] === width && size[1] === sharpness) return;
    [width, sharpness] = size;
    const corner = parseFloat(getComputedStyle(slot.firstElementChild).borderTopLeftRadius);
    look = new Look(snowCap(width, { height: 25, droop: 14, corner, inset: corner * 0.29, seed, step: 41 }), width, (x) => edgeAt(x, width, corner), seed);
    const height = look.bottom - look.top;
    Object.assign(canvas, { width: Math.round(width * sharpness), height: Math.round(height * sharpness) });
    Object.assign(canvas.style, { top: `${look.top}px`, height: `${height}px` });
    draw();
  };
  const grow = (now) => {
    const seconds = Math.max(now - grownAt, 0) / 1000;
    grownAt += seconds * 1000;
    if (lying.isFull) return;
    lying.grow(seconds);
    wait = lying.isFull ? 0 : wait - seconds;
  };
  const unwatch = onResize(slot, measure);
  measure();
  return {
    measure,
    fill() {
      lying.fill();
      draw();
    },
    /** One frame. The grains fall in front of the page, so they are drawn there. */
    live(now, seconds, front) {
      grow(now);
      if (wait <= 0) draw();
      if (!lying.grains.length) return;
      lying.fall(seconds);
      const { left, top } = slot.getBoundingClientRect();
      front.fillStyle = '#fff';
      for (const { x, y, radius, alpha } of lying.grains) {
        front.globalAlpha = alpha;
        front.beginPath();
        front.arc(left + x, top + y, radius, 0, 7);
        front.fill();
      }
    },
    /** What fell since the last frame lies there before the mouse comes, so a new hole never jumps. */
    sweep(from, to) {
      grow(to.now);
      const { left, top } = slot.getBoundingClientRect(), [start, end] = [from, to].map(({ x, y }) => [x - left, y - top]);
      if (lying.sweep(start, end, (to.now - from.now) / 1000, width, (x) => look.shapeAt(x))) wait = 0;
    },
    remove() {
      unwatch();
      canvas.remove();
    }
  };
}

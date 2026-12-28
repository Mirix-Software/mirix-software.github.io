// Shapes of the Mirix marks. The build draws faces and the logo with them, the winter look makes lamps, flakes and snow.

export const MOUTH = 'M83.24 64C87.51 64 92.13 63.41 95.63 65.87C97.56 67.23 98.81 69.37 98.98 71.73C99.17 74.41 97.88 76.91 96.12 78.95C92.66 82.94 88.11 85.76 83.48 88.29C77.07 91.78 70.26 94.44 63.23 96.4C56.21 98.35 48.99 99.57 41.71 99.91C35.65 100.19 29.54 99.94 23.66 98.47C19.31 97.38 15.15 95.57 11.63 92.8C8.33 90.2 5.74 86.83 3.92 83.05C2.22 79.51 .69 75.76 1.04 71.86C1.25 69.46 2.47 67.26 4.43 65.87C7.93 63.41 12.55 64 16.83 64Z';

/** Eyes of the programs in the 100 x 100 box of a face, `middle` is the center of an eye. */
export const EYES = {
  i: { d: 'M1 11.3A11.3 11.3 0 0 1 23.6 11.3V40.7A11.3 11.3 0 0 1 1 40.7Z', middle: [12.3, 26] },
  x: { d: 'M68.78 12.37L82.91 1.97A10.1 10.1 0 0 1 97.03 4.11A10.1 10.1 0 0 1 94.89 18.23L87.07 23.99A2.5 2.5 0 0 0 87.07 28.01L94.89 33.77A10.1 10.1 0 0 1 97.03 47.89A10.1 10.1 0 0 1 82.91 50.03L68.78 39.63A2.5 2.5 0 0 0 65.82 39.63L51.69 50.03A10.1 10.1 0 0 1 37.57 47.89A10.1 10.1 0 0 1 39.71 33.77L47.53 28.01A2.5 2.5 0 0 0 47.53 23.99L39.71 18.23A10.1 10.1 0 0 1 37.57 4.11A10.1 10.1 0 0 1 51.69 1.97L65.82 12.37A2.5 2.5 0 0 0 68.78 12.37Z', middle: [67.3, 26] },
  play: { d: 'M1 10.2A10.2 10.2 0 0 1 17.04 1.84L39.64 17.64A10.2 10.2 0 0 1 39.64 34.36L17.04 50.16A10.2 10.2 0 0 1 1 41.8Z', middle: [24.5, 26] },
  back: { d: 'M82.96 1.84A10.2 10.2 0 0 1 99 10.2L99 41.8A10.2 10.2 0 0 1 82.96 50.16L60.36 34.36A10.2 10.2 0 0 1 60.36 17.64Z', middle: [75.5, 26] },
  spark: { d: 'M61.28 -2.71A6.8 6.8 0 0 1 73.92 -2.71L77.39 6.02Q79.6 11.6 85.22 13.71L94.59 17.24A6.8 6.8 0 0 1 94.59 29.97L85.22 33.49Q79.6 35.6 77.39 41.18L73.92 49.91A6.8 6.8 0 0 1 61.28 49.91L57.81 41.18Q55.6 35.6 49.98 33.49L40.61 29.97A6.8 6.8 0 0 1 40.61 17.24L49.98 13.71Q55.6 11.6 57.81 6.02Z', middle: [67.6, 23.6] }
};

export const COLORS = { night: '#1d1546', purple: '#6d2ca0', teal: '#00766c', amber: '#ffc02e', lime: '#d3f95c', pink: '#ff4f88', lilac: '#c39bff' };

/** The two eyes and the grin. The classes let the page blink. */
export function face(left, right, color) {
  return `<g class="eyes"><path d="${EYES[left].d}"/><path d="${EYES[right].d}" fill="${color}"/></g><path class="mouth" d="${MOUTH}"/>`;
}

const round = (number) => Math.round(number * 100) / 100;

/** Numbers from 0 to 1 that repeat with the same seed, so the snow keeps its shape. */
export function random(seed) {
  let state = seed;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
}

/** Points of a closed line that goes smoothly through the given ones. */
export function smooth(points, roundness = 0.92) {
  const at = (index) => points[(index + points.length) % points.length], pull = roundness / 3, parts = 24;
  return points.flatMap((from, index) => {
    const [before, to, after] = [at(index - 1), at(index + 1), at(index + 2)];
    return Array.from({ length: parts }, (_, part) => {
      const t = part / parts, left = 1 - t;
      return [0, 1].map((axis) => left ** 3 * from[axis] + 3 * left ** 2 * t * (from[axis] + (to[axis] - before[axis]) * pull)
        + 3 * left * t ** 2 * (to[axis] - (after[axis] - from[axis]) * pull) + t ** 3 * to[axis]);
    });
  });
}

/** How low the upper edge of a box with round corners is at `x`. */
export function edgeAt(x, width, corner) {
  const toEnd = Math.min(x, width - x);
  return toEnd < corner ? corner - Math.sqrt(Math.max(0, corner ** 2 - (corner - toEnd) ** 2)) : 0;
}

/** The outline of snow on the upper edge of a box with round corners. The ends lie on the corners, the lower edge hangs down in drops. */
export function snowCap(width, { height, droop, corner, inset, seed, step }) {
  const next = random(seed), length = width - 2 * inset;
  const edge = (x) => edgeAt(x, width, corner);
  const humps = Math.max(6, Math.round(length / (step * 1.35))), drops = Math.max(6, Math.round(length / step));
  const top = [], bottom = [];
  for (let hump = 1; hump < humps; hump++) {
    const place = hump / humps, x = inset + length * place;
    const side = Math.min(1, (Math.min(place, 1 - place) * length) / (corner * 1.25)) ** 0.7;
    // The highest place is a little to the left, like the lowest one of the grin
    const slope = 0.72 + 0.28 * Math.cos((place - 0.36) * 4.1);
    top.push([x, edge(x) - height * side * slope * (hump % 2 ? 0.86 + next() * 0.2 : 1.02 + next() * 0.22)]);
  }
  for (let drop = drops - 1; drop > 0; drop--) {
    const place = drop / drops, x = inset + length * place + (next() - 0.5) * step * 0.34;
    const side = Math.min(1, (Math.min(place, 1 - place) * length) / (corner * 1.1));
    bottom.push([x, edge(x) + 1 + droop * side * (drop % 2 ? 0.62 + next() * 0.62 : 0.04 + next() * 0.14)]);
  }
  const tip = Math.min(height * 0.62, length * 0.045), start = inset, end = width - inset;
  const nub = (x, below) => [x, edge(x) + below];
  return smooth([
    nub(start, 0), nub(start + tip, -height * 0.5), ...top, nub(end - tip, -height * 0.46), nub(end, 0), nub(end - tip * 1.1, 1 + droop * 0.3),
    ...bottom.filter(([x]) => x > start + tip * 2.4 && x < end - tip * 2.4), nub(start + tip * 1.1, 1 + droop * 0.3)
  ]);
}

/** A wire with two sags and `count` places for lamps on it. */
export function wire(width, count, { left = 10, middle = 22, right = 0, sag = 26 } = {}) {
  const half = width * 0.53, first = [half * 0.44, left + sag * 2.05], second = [half + (width - half) * 0.42, middle + sag * 1.75];
  const curve = (from, control, to, t) => (1 - t) ** 2 * from + 2 * (1 - t) * t * control + t * t * to;
  const hooks = Array.from({ length: count }, (_, index) => {
    const x = (width * (index + 0.5)) / count, isFirst = x < half;
    let [low, high] = [0, 1];
    for (let turn = 0; turn < 24; turn++) {
      const t = (low + high) / 2;
      if ((isFirst ? curve(0, first[0], half, t) : curve(half, second[0], width, t)) < x) low = t;
      else high = t;
    }
    return [x, isFirst ? curve(left, first[1], middle, low) : curve(middle, second[1], right, low)];
  });
  return { d: `M0 ${left}Q${round(first[0])} ${round(first[1])} ${round(half)} ${middle}Q${round(second[0])} ${round(second[1])} ${round(width)} ${right}`, hooks };
}

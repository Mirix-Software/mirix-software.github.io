// The New Year look, December 15 to January 14: snow, a garland of eyes, a tree, and snowballs that fly where you click.
import { COLORS, EYES, MOUTH, random, snowCap, wire } from './shapes.js';

const LAMPS = [['back', COLORS.amber], ['spark', COLORS.lime], ['x', COLORS.pink], ['i', '#fff'], ['play', COLORS.lilac]];
const FLIGHT_MS = 460, MELT_AFTER_MS = 1700, MELT_MS = 900, NEW_BALL_MS = 2600;
/** More of them at once would hide the page */
const MOST_SPLASHES = 6;

const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const between = (from, to) => from + Math.random() * (to - from);

function element(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template.content.firstElementChild;
}

/** Puts on the New Year look and returns the function that takes it off. */
export function dress() {
  const parts = [garland(), ...caps(), tree(), pile(), snow()].filter(Boolean);
  const balls = parts.find((part) => part.take);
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

// ---------- Snow on the tiles, the tree and the snowballs on it ----------

function caps() {
  return [...document.querySelectorAll('.slot')].map((slot, index) => {
    const root = slot.appendChild(element('<svg class="cap" aria-hidden="true"><path fill="url(#cap)"/><defs><linearGradient id="cap" x2="0" y2="1"><stop offset=".2" stop-color="#fff"/><stop offset="1" stop-color="#c9dbf6"/></linearGradient></defs></svg>'));
    const unwatch = onResize(slot, () => {
      const corner = parseFloat(getComputedStyle(slot.firstElementChild).borderTopLeftRadius);
      root.firstElementChild.setAttribute('d', snowCap(slot.clientWidth, { height: 25, droop: 14, corner, inset: corner * 0.29, seed: [91, 135, 57][index % 3], step: 41 }));
    });
    return { remove: () => (unwatch(), root.remove()) };
  });
}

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
  const root = place.appendChild(element(`<div class="pile" aria-hidden="true">${
    [[0, -68, 19], [-19, -34, 19], [20, -34, 19.5], [-38, 0, 20], [38, 1, 21], [0, 1, 19]]
      .map(([x, y, radius]) => `<i class="ball" style="left:${x - radius}px;top:${y - radius}px;width:${radius * 2}px"></i>`).join('')}</div>`));
  return {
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

// ---------- Falling snow ----------

/** White dots and flakes made of the letters I and X. They fall in front of the page and melt before texts and pictures. */
function snow() {
  const canvas = document.body.appendChild(element('<canvas class="snow" aria-hidden="true"></canvas>'));
  const context = canvas.getContext('2d'), sprites = [drawSprite(false), drawSprite(true)];
  let flakes = [], shelters = [], frame = 0, last = 0, lastScroll = scrollY;
  const wind = { x: 0, y: 0, speedX: 0, speedY: 0 };

  const measure = () => {
    const [width, height, sharpness] = [innerWidth, innerHeight, Math.min(devicePixelRatio, 2)];
    canvas.width = width * sharpness;
    canvas.height = height * sharpness;
    context.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    shelters = [...document.querySelectorAll('.about, .shot, .logo, nav, .text, .page-hero, footer')].map((target) => {
      const { left, top, right, bottom } = target.getBoundingClientRect();
      return [left - 6, top + scrollY - 6, right + 6, bottom + scrollY + 6];
    });
    const count = Math.min(130, Math.round((width * height) / 11_000));
    flakes = Array.from({ length: count }, (_, index) => flakes[index] ?? newFlake(width, height));
    if (lessMotion.matches) draw(0);
  };

  const draw = (now) => {
    if (!lessMotion.matches) frame = requestAnimationFrame(draw);
    // Sixty frames a second are enough for snow, whatever the display can do
    if (now - last < 13 && !lessMotion.matches) return;
    const seconds = Math.min((now - last) / 1000, 0.05) || 0, scrolled = scrollY - lastScroll;
    last = now;
    lastScroll = scrollY;
    const [width, height] = [innerWidth, innerHeight];
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      // The hand of the person stirs the snow around the pointer
      const near = Math.max(0, 1 - Math.hypot(flake.x - wind.x, flake.y - wind.y) / 150);
      flake.speedX += (Math.sin(now / 1000 / flake.swing + flake.phase) * 9 * flake.depth - flake.speedX) * Math.min(1, seconds * 1.6) + wind.speedX * near * 0.09;
      flake.speedY += (14 + 34 * flake.depth - flake.speedY) * Math.min(1, seconds * 1.6) + wind.speedY * near * 0.09;
      flake.x = wrap(flake.x + flake.speedX * seconds, width);
      flake.y = wrap(flake.y + flake.speedY * seconds - scrolled * (0.35 + 0.5 * flake.depth), height);
      flake.turn += flake.spin * seconds;
      const isHidden = shelters.some(([left, top, right, bottom]) => flake.x > left && flake.x < right && flake.y + scrollY > top && flake.y + scrollY < bottom);
      flake.shown += ((isHidden ? 0 : 1) - flake.shown) * (seconds ? Math.min(1, seconds * 9) : 1);
      if (flake.shown < 0.02) continue;
      context.globalAlpha = flake.shown * flake.alpha;
      if (flake.isStar) {
        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(flake.turn);
        context.drawImage(sprites[1], -flake.size / 2, -flake.size / 2, flake.size, flake.size);
        context.restore();
      } else context.drawImage(sprites[0], flake.x - flake.size / 2, flake.y - flake.size / 2, flake.size, flake.size);
    }
    wind.speedX *= 0.86;
    wind.speedY *= 0.86;
  };

  const blow = (event) => Object.assign(wind, {
    x: event.clientX, y: event.clientY,
    speedX: Math.max(-60, Math.min(60, wind.speedX + event.movementX)), speedY: Math.max(-60, Math.min(60, wind.speedY + event.movementY))
  });
  const unwatch = onResize(document.body, measure);
  addEventListener('resize', measure);
  addEventListener('pointermove', blow, { passive: true });
  frame = requestAnimationFrame(draw);
  return {
    remove() {
      cancelAnimationFrame(frame);
      unwatch();
      removeEventListener('resize', measure);
      removeEventListener('pointermove', blow);
      canvas.remove();
    }
  };
}

function newFlake(width, height) {
  const depth = Math.random(), isStar = Math.random() < 0.3;
  return {
    x: Math.random() * width, y: Math.random() * height, speedX: 0, speedY: 14 + 34 * depth, depth, isStar, shown: 0,
    size: isStar ? 8 + depth * 13 : 2.4 + depth ** 2 * 6.4, alpha: 0.35 + 0.55 * depth,
    swing: between(0.8, 1.7), phase: between(0, 7), turn: between(0, 7), spin: between(-0.5, 0.5)
  };
}

/** Keeps a place between -12 and `limit` + 12, what leaves on one side comes back on the other. */
function wrap(value, limit) {
  const span = limit + 24;
  return ((((value + 12) % span) + span) % span) - 12;
}

function drawSprite(isStar) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 48, height: 48 }), context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.translate(24, 24);
  context.beginPath();
  if (isStar) {
    for (let ray = 0; ray < 3; ray++) {
      context.roundRect(-4.2, -23, 8.4, 46, 4.2);
      context.rotate(Math.PI / 3);
    }
  } else context.arc(0, 0, 23, 0, 7);
  context.fill();
  return canvas;
}

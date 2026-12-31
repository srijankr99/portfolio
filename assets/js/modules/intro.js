// intro.js: the opening of the Home page. It plays by itself, so a visitor never has to do anything:
// the ID card drops in on its strap, a designer's cursor selects it, pulls it down and lets go, the card springs
// into its place in the hero, and the same cursor draws the headline and clicks "View my work".
//
// How it works, in short:
//   1. An inline script in <head> adds `intro-on` (and `intro-hold`) to <html> when Home is opened fresh, so the
//      overlay is in charge before the first paint and the hero is hidden.
//   2. This file builds the overlay: a copy of the card, a lanyard drawn in SVG, the cursor, selection boxes and a
//      Skip button. Every frame is worked out from the time alone (see `render`).
//   3. When the cursor lets go, the backdrop fades and the copy of the card springs to exactly where the real card
//      sits (measured from the real one), then the real card takes over.
// It plays when Home is opened fresh (typed address or a link from elsewhere), not on a refresh and not when clicking around
// inside the site. The replay icon in the nav links to Home with ?intro. Reduced-motion visitors never see it.
// Sound: browsers block it until a click, so the cursor's tag says "Click for sound"; that click joins the sound in where
// the animation is. The speaker button in the nav mutes it. Skip, a later click, the wheel or a key ends the opening.

import * as s from './synth.js?v=6';
import { open } from './synth.js?v=6';

const SVG_NS = 'http://www.w3.org/2000/svg';
const STRAP = 152;      // distance from the top of the screen to the top of the card at scale 1 (px)

// timeline, in seconds
const CLICK = 1.85;     // the cursor selects the card
const PULL_FROM = 2.15;
const PULL_TO = 3.05;
const RELEASE = 3.35;   // let go: the page comes in

const clamp = (x) => Math.min(1, Math.max(0, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const soft = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const out = (x) => 1 - Math.pow(1 - x, 3);
const mix = (a, b, k) => a + (b - a) * k;
// a damped spring going from 1 to 0
const spring = (t, zeta, omega) => {
  if (t <= 0) return 1;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
};
const size = (w, h) => `${Math.round(w)} × ${Math.round(h)}`;

function make(tag, cls, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html) node.innerHTML = html;
  return node;
}

// a selection box with four handles and a label
const frame = () => make('div', 'intro-box', '<b></b><i></i><i></i><i></i><i></i><span></span>');

function show(box, x, y, w, h, opacity, label, rotate = 0) {
  box.style.cssText = `opacity:${opacity};width:${w}px;height:${h}px;transform:translate(${x}px,${y}px) rotate(${rotate}deg)`;
  box.querySelector('span').textContent = label;
}

export function initIntro() {
  const root = document.documentElement;
  if (!root.classList.contains('intro-on')) return;

  const hang = document.querySelector('[data-id-card]');
  const realCard = hang && hang.querySelector('.id-card-wrap');
  const h1 = document.querySelector('.hero__statement');
  const button = document.querySelector('.hero__meta .btn');
  if (!realCard || !h1 || !button) { root.classList.remove('intro-on', 'intro-hold'); return; }

  window.scrollTo(0, 0);
  // keep the address clean after a replay (?intro); a refresh then does not play it again
  if (/[?&]intro/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);

  // ---------- build the overlay ----------
  const overlay = make('div', 'intro');
  const bg = make('div', 'intro__bg');
  const card = make('div', 'intro__card');
  const sway = make('div', 'intro__sway');
  sway.appendChild(realCard.cloneNode(true));
  sway.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; });   // the copy is decoration
  card.appendChild(sway);

  // lanyard: two straps meeting above the clip, drawn from the card's position every frame
  const lanyard = document.createElementNS(SVG_NS, 'svg');
  lanyard.setAttribute('class', 'intro__lanyard');
  lanyard.innerHTML = '<path fill="none" stroke="currentColor" stroke-linecap="round"/><path fill="none" stroke="currentColor" stroke-linecap="round"/><rect fill="currentColor"/><circle fill="none" stroke="currentColor"/>';
  const [strapL, strapR, clip, ring] = lanyard.children;

  const cardBox = frame(), textBox = frame(), btnBox = frame();
  textBox.classList.add('is-top');
  const ghost = make('div', 'intro-ghost');
  const measure = make('div', 'intro-measure', '<span></span>');
  const guideV = make('div', 'intro-guide intro-guide--v');
  const guideH = make('div', 'intro-guide intro-guide--h');
  const cursor = make('div', 'intro-cursor', '<b></b><svg viewBox="0 0 24 24"><path d="M3.2 2.6C2.7 2.4 2.2 2.9 2.4 3.4L9 20.6c.2.6 1 .6 1.2 0l2.4-7c.1-.4.5-.8.9-.9l7.1-2.4c.6-.2.6-1 0-1.2z"/></svg><span>Srijan</span>');

  // everything drawn is decoration; only Skip is for screen readers
  const scene = make('div');
  scene.setAttribute('aria-hidden', 'true');
  scene.append(bg, guideV, guideH, ghost, measure, card, lanyard, cardBox, textBox, btnBox, cursor);
  const skip = make('button', 'intro__skip', 'Skip');
  skip.type = 'button';
  overlay.append(scene, skip);
  document.body.appendChild(overlay);

  const copy = [...document.querySelectorAll('.hero__copy .hero-anim')];
  copy.forEach((n) => { n.style.animation = 'none'; n.style.opacity = '0'; });

  // ---------- geometry ----------
  let S = 1, cw = 0, ch = 0, left0 = 0, top0 = 0, pullBy = 0, gripAt = 0.93;
  let draws = true, presses = true, end = 6.7;
  let pan = 0;                       // phones: how far the page glides down to bring the headline and button on screen

  function measureUp() {
    const W = card.offsetWidth;
    S = parseFloat(realCard.closest('.id-stage').style.zoom) || 1;   // exactly the size of the card in the hero
    cw = W * S;
    ch = card.offsetHeight * S;
    left0 = (window.innerWidth - cw) / 2;
    top0 = STRAP * S;
    pullBy = 118 * S + 24;
    // where the cursor takes hold, as a share of the card's height: higher up on short screens, so it stays in view
    gripAt = Math.max(0.5, Math.min(0.93, (window.innerHeight - 56 - top0 - pullBy) / ch));
    // on a phone the headline sits below the card: the page glides down for the drawing, then back up.
    // If it still would not fit, the cursor leaves after the pull.
    pan = Math.max(0, button.getBoundingClientRect().bottom + window.scrollY + 24 - window.innerHeight);
    const hr = h1.getBoundingClientRect();
    draws = hr.bottom - pan + 10 < window.innerHeight && hr.top - pan > 60;
    if (!draws) pan = 0;
    presses = draws && button.getBoundingClientRect().bottom - pan < window.innerHeight;
    end = !draws ? 5.2 : presses ? 7.6 : 6.1;
  }

  // where the card is: dropping in, lifted a touch, pulled against the strap, then sprung to its place (`T`)
  function cardAt(t, T) {
    const y = top0 - (top0 + ch + 60) * spring(t - 0.1, 0.68, 6.2);
    const r = -4.5 * spring(t - 0.1, 0.3, 4.6) * span(t, 0.1, 0.25);
    if (t < RELEASE) {
      const lift = -9 * S * Math.sin(Math.PI * span(t, 2.02, 2.3));
      const pull = soft(span(t, PULL_FROM, PULL_TO));
      const shake = Math.sin(t * 46) * 1.4 * span(t, PULL_TO - 0.15, PULL_TO);      // it strains just before the let go
      return { x: left0 + 14 * S * pull + shake, y: y + lift + pullBy * pull, r: r + 2.6 * pull, tension: pull };
    }
    const u = t - RELEASE;
    const side = soft(span(u, 0.04, 1.2));
    const flick = t > 6.32 && presses ? 4.2 * Math.sin((t - 6.32) * 8) * Math.exp(-3.2 * (t - 6.32)) : 0;
    return {
      x: mix(left0 + 14 * S, T.left, side),
      y: T.top + (top0 + pullBy - T.top) * spring(u, 0.42, 7.2),
      r: 2.6 * spring(u, 0.5, 9) - 8 * Math.sin(Math.PI * side) + 2.6 * Math.sin(u * 6) * Math.exp(-2.4 * u) * span(u, 0.9, 1.2) + flick,
      tension: 0,
    };
  }
  // the cursor's route: each leg is a curve [start, end, from, to, control 1, control 2] with a hand-like speed
  const hand = (x) => x * x * x * (10 + x * (6 * x - 15));
  const bez = (a, b, c, d, k) => a * (1 - k) ** 3 + 3 * b * k * (1 - k) ** 2 + 3 * c * k * k * (1 - k) + d * k ** 3;
  function cursorAt(t, T) {
    const hr = h1.getBoundingClientRect(), br = button.getBoundingClientRect();
    const held = cardAt(Math.min(t, RELEASE), T);
    const grip = [held.x + cw * 0.8, held.y + ch * gripAt];
    const off = [window.innerWidth * 0.86, window.innerHeight + 60];
    const legs = [[0.8, 1.78, off, grip, [off[0] - 40, grip[1] - 40], [grip[0] + 190, grip[1] + 90]]];
    if (t > RELEASE) {
      const from = [left0 + 14 * S + cw * 0.8, top0 + pullBy + ch * gripAt];
      const flung = [from[0] - 30, from[1] + 34];                      // the hand carries on a little after letting go
      legs.push([RELEASE, 3.55, from, flung, from, flung]);
      if (!draws) {
        legs.push([3.6, 4.5, flung, off, [flung[0] + 60, flung[1] - 40], [off[0], off[1] - 200]]);
      } else {
        const a = [hr.left - 14, hr.top - 12], z = [hr.right + 14, hr.bottom + 10];
        legs.push([3.55, 4.05, flung, a, [flung[0] - 160, flung[1] - 40], [a[0] + 140, a[1] - 110]]);
        legs.push([4.15, 5.0, a, z, [mix(a[0], z[0], 0.3), mix(a[1], z[1], 0.3)], [mix(a[0], z[0], 0.7), mix(a[1], z[1], 0.7)]]);
        if (presses) {
          const b = [br.left + br.width * 0.72, br.top + br.height * 0.6];
          const tap = [T.left + T.width * 0.06, T.top + T.height * 0.62];
          legs.push([5.15, 5.6, z, b, [z[0] + 10, z[1] + 90], [b[0] + 120, b[1] - 10]]);
          legs.push([5.85, 6.34, b, tap, [b[0] + 80, b[1] + 90], [tap[0] - 180, tap[1] + 40]]);
          legs.push([6.5, 7.3, tap, off, [tap[0] - 90, tap[1] + 60], [off[0] - 240, off[1] - 120]]);
        } else {
          legs.push([5.3, 6.0, z, off, [z[0] + 80, z[1] + 60], [off[0], off[1] - 220]]);
        }
      }
    }
    let p = off;
    for (const [a, b, from, to, c1, c2] of legs) {
      if (t < a) break;
      const k = hand(span(t, a, b));
      p = [bez(from[0], c1[0], c2[0], to[0], k), bez(from[1], c1[1], c2[1], to[1], k)];
    }
    return p;
  }
  const fadeIn = (node, t, at, lift = 14) => {
    const k = out(span(t, at, at + 0.6));
    node.style.opacity = k;
    node.style.translate = `0 ${(1 - k) * lift}px`;
  };

  function render(t) {
    if (pan && t >= RELEASE) {
      const k = soft(span(t, RELEASE + 0.1, 4.1)) * (1 - soft(span(t, end - 0.9, end - 0.1)));
      window.scrollTo({ top: pan * k, behavior: 'instant' });
    }
    const T = realCard.getBoundingClientRect();
    const c = cardAt(t, T);
    card.style.transform = `translate(${c.x}px, ${c.y}px) scale(${S})`;
    sway.style.rotate = `${c.r}deg`;
    bg.style.opacity = 1 - soft(span(t, RELEASE, RELEASE + 0.9));

    const cx = c.x + cw / 2, ringY = c.y + 2 * S, apexY = ringY - 24 * S;
    const lean = (cx - (left0 + cw / 2)) * 0.02;
    strapL.setAttribute('d', `M${cx - 28 * S - lean} -20 L${cx} ${apexY}`);
    strapR.setAttribute('d', `M${cx + 28 * S - lean} -20 L${cx} ${apexY}`);
    strapL.setAttribute('stroke-width', 5 * S * (1 - 0.3 * c.tension));
    strapR.setAttribute('stroke-width', 5 * S * (1 - 0.3 * c.tension));
    for (const [k, v] of Object.entries({ x: cx - 7 * S, y: ringY - 38 * S, width: 14 * S, height: 22 * S, rx: 4 * S })) clip.setAttribute(k, v);
    for (const [k, v] of Object.entries({ cx, cy: ringY, r: 12 * S, 'stroke-width': 5 * S })) ring.setAttribute(k, v);

    // 1. the card is selected, pulled (with a distance measure), and snaps into place
    const selected = span(t, CLICK, CLICK + 0.12) * (1 - span(t, RELEASE + 1.15, RELEASE + 1.45));
    show(cardBox, c.x, c.y, cw, ch, selected, size(cw, ch), c.r);
    const measuring = t > PULL_FROM && t < RELEASE + 0.1 ? span(t, PULL_FROM, PULL_FROM + 0.2) : 0;
    const pulled = Math.max(0, c.y - top0);
    ghost.style.cssText = `opacity:${measuring};width:${cw}px;height:${ch}px;transform:translate(${left0}px,${top0}px)`;
    measure.style.cssText = `opacity:${measuring};left:${left0 + cw + 22}px;top:${top0}px;height:${pulled}px`;
    measure.firstElementChild.textContent = Math.round(pulled);
    const g = span(t, RELEASE + 0.75, RELEASE + 0.95) * (1 - span(t, RELEASE + 1.35, RELEASE + 1.7));
    guideV.style.cssText = `opacity:${g};left:${T.left + cw / 2}px`;
    guideH.style.cssText = `opacity:${g};top:${T.top}px`;

    // 2. the same cursor then works on the page
    const [eyebrow, , sub, meta] = copy;
    if (draws) {
      const hr = h1.getBoundingClientRect(), br = button.getBoundingClientRect();
      const drawn = soft(span(t, 4.15, 5.0));
      const w = (hr.width + 28) * drawn, h = (hr.height + 22) * drawn;
      show(textBox, hr.left - 14, hr.top - 12, w, h, t > 4.1 ? 1 - span(t, 5.45, 5.75) : 0, size(w, h));
      h1.style.opacity = t > 4.15 ? 1 : 0;
      h1.style.clipPath = drawn < 1 ? `inset(0 ${Math.max(0, hr.width + 14 - w)}px ${Math.max(0, hr.height + 10 - h)}px 0)` : 'none';
      fadeIn(eyebrow, t, 4.0, 8);
      fadeIn(sub, t, 5.05);
      fadeIn(meta, t, 5.3);
      if (presses) {
        const on = span(t, 5.65, 5.75) * (1 - span(t, 6.0, 6.3));
        show(btnBox, br.left - 6, br.top - 6, br.width + 12, br.height + 12, on, size(br.width, br.height));
        button.style.scale = t > 5.65 && t < 5.95 ? 1 - 0.06 * Math.sin(Math.PI * span(t, 5.65, 5.95)) : '';
      }
    } else {
      copy.forEach((n, i) => fadeIn(n, t, 3.6 + i * 0.12));
    }

    // the cursor leans into its movement and presses in on a click
    const [x, y] = cursorAt(t, T), [px] = cursorAt(Math.max(0, t - 0.05), T);
    const tilt = Math.max(-12, Math.min(12, (x - px) * 0.25));
    const clicks = [CLICK, draws && 4.1, presses && 5.65, presses && 6.32].filter(Boolean);
    const down = (t > CLICK && t < RELEASE) || (draws && t > 4.1 && t < 5.0);
    const click = clicks.find((k) => t >= k && t < k + 0.45);
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    cursor.style.opacity = span(t, 0.85, 1.05) * (1 - span(t, end - 0.35, end - 0.05));
    cursor.querySelector('svg').style.cssText = `rotate:${tilt}deg;scale:${down ? 0.86 : 1}`;
    const rp = click === undefined ? 1 : span(t, click, click + 0.45);
    cursor.querySelector('b').style.cssText = `scale:${0.3 + rp * 1.3};opacity:${1 - rp}`;
  }

  function soundTrack(t0) {
    const at = (t) => t0 + t;
    s.hiss(at(0.08), 260, { mid: 1200, to: 500, dur: 0.6, gain: 0.11, attack: 0.18 });         // the card drops in
    s.thud(at(0.52), 0.07); s.clink(at(0.55), 0.035); s.clink(at(0.86), 0.012);
    s.hiss(at(0.85), 2600, { to: 4200, dur: 0.9, gain: 0.01, attack: 0.35 });                   // the cursor glides in
    s.press(at(CLICK)); s.note(at(CLICK + 0.02), 880, 0.028, 0.25); s.note(at(CLICK + 0.09), 1318, 0.022, 0.3);
    for (let i = 1; i <= 13; i++) {                                                             // one tick as the pull grows
      const k = i / 14, x = k < 0.5 ? Math.cbrt(k / 4) : 1 - Math.cbrt(2 * (1 - k)) / 2;
      const when = at(PULL_FROM + x * (PULL_TO - PULL_FROM));
      s.hiss(when, 1700 + i * 130, { dur: 0.018, gain: 0.05, attack: 0.001, q: 3 });
      s.tone(when, 260 + i * 22, { dur: 0.04, gain: 0.025, type: 'triangle' });
    }
    s.tone(at(PULL_FROM), 70, { to: 120, dur: 1.2, gain: 0.03, attack: 0.5 });                  // the strap under strain
    s.release(at(RELEASE), 0.09);
    s.tone(at(RELEASE), 330, { to: 130, dur: 0.3, gain: 0.08, type: 'triangle' });              // twang
    s.hiss(at(RELEASE + 0.02), 420, { mid: 2600, to: 600, dur: 0.55, gain: 0.13, attack: 0.1 });
    s.thud(at(RELEASE + 0.31), 0.12); s.clink(at(RELEASE + 0.33), 0.03);
    s.clink(at(RELEASE + 0.55), 0.018); s.thud(at(RELEASE + 0.8), 0.04); s.clink(at(RELEASE + 1.02), 0.009);
    [523, 659, 784].forEach((f, i) => s.tone(at(RELEASE + 0.1 + i * 0.05), f, { dur: 1.1, gain: 0.012, attack: 0.25 }));
    if (!draws) { [784, 988].forEach((f, i) => s.note(at(3.75 + i * 0.16), f, 0.035)); return; }
    s.note(at(4.0), 784, 0.035);
    s.press(at(4.1));
    s.tone(at(4.15), 392, { to: 784, dur: 0.85, gain: 0.022, attack: 0.3 });                    // drawing the frame
    s.hiss(at(4.15), 1800, { to: 3600, dur: 0.85, gain: 0.022, attack: 0.25, q: 2 });
    s.release(at(5.0)); s.note(at(5.02), 988, 0.04);
    s.note(at(5.1), 1175, 0.028, 0.4); s.note(at(5.34), 1318, 0.028, 0.4);
    if (!presses) return;
    s.press(at(5.65), 0.11); s.release(at(5.79)); s.note(at(5.68), 784, 0.05, 0.8); s.note(at(5.76), 1175, 0.04, 0.9);
    s.press(at(6.32), 0.05); s.clink(at(6.34), 0.04); s.hiss(at(6.36), 500, { mid: 1100, to: 400, dur: 0.6, gain: 0.04, attack: 0.15 });
    s.clink(at(6.75), 0.014);
  }

  // ---------- running and ending ----------
  let done = false, raf = 0, revealed = false, t0 = 0, audible = false;
  let wanted = true;                                  // false when the speaker button has muted the site
  try { wanted = localStorage.getItem('sound') !== 'off'; } catch (e) { /* ignore */ }
  const bus = open();                                 // stays silent until the browser allows it
  const tag = cursor.querySelector('span');
  const ask = matchMedia('(pointer: coarse)').matches ? 'Tap for sound' : 'Click for sound';
  const label = () => {
    const waiting = wanted && !audible;
    tag.textContent = waiting ? ask : 'Srijan';
    overlay.style.cursor = waiting ? 'pointer' : '';
  };

  const tidy = () => {
    copy.forEach((n) => { n.style.opacity = '1'; n.style.translate = 'none'; });
    h1.style.clipPath = 'none';
    button.style.scale = '';
  };
  // the page behind becomes real: the nav shows, scrolling is allowed, clicks go through
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    root.classList.remove('intro-on');
    overlay.classList.add('is-through');
    skip.classList.add('is-gone');
  };
  function finish(landed) {
    cancelAnimationFrame(raf);
    tidy();
    document.dispatchEvent(new CustomEvent('intro:done', { detail: { landed } }));
    root.classList.remove('intro-hold');
    overlay.remove();
    stops.forEach(([type, fn]) => window.removeEventListener(type, fn, true));
  }
  // Skip: fade the overlay away. If the card had not been let go yet, it does its normal drop-in instead.
  function jump() {
    if (done) return;
    done = true;
    const landed = revealed;
    bus.master.gain.setTargetAtTime(0.0001, bus.ctx.currentTime, 0.04);
    cancelAnimationFrame(raf);
    reveal();
    tidy();
    overlay.style.transition = 'opacity .35s';
    overlay.style.opacity = '0';
    setTimeout(() => finish(landed), 360);
  }

  const waitsFor = (e) => wanted && !audible && !done && !e.target.closest('a, button');
  // sound joins the animation where it is: cues that are already past are dropped, nothing starts over
  function unmute() {
    if (done || audible) return;
    audible = true;
    label();
    if (!t0) return;                              // not started yet: the start below schedules it
    const elapsed = (performance.now() - t0) / 1000;
    s.skipBefore(bus.ctx.currentTime - 0.02);
    soundTrack(bus.ctx.currentTime - elapsed);
  }

  const width = window.innerWidth;
  const stops = [
    // the first click on the page turns the sound on; links and buttons work as usual
    ['pointerdown', (e) => { if (!waitsFor(e)) jump(); }],
    ['pointerup', (e) => { if (waitsFor(e)) bus.ctx.resume().then(unmute); }],
    ['wheel', jump],
    ['keydown', jump],
    ['resize', () => { if (window.innerWidth !== width) jump(); }],   // a turned phone or resized window
  ];
  stops.forEach(([type, fn]) => window.addEventListener(type, fn, true));
  skip.addEventListener('click', () => { jump(); window.scrollTo({ top: 0, behavior: 'instant' }); });

  measureUp();
  label();
  // Plays with sound at once if the browser allows it (usual after the replay icon); on a first visit this waits for a click.
  if (wanted) bus.ctx.resume().then(unmute);
  render(0);
  const step = (now) => {
    if (done) return;
    const t = Math.max(0, (now - t0) / 1000);
    if (t >= RELEASE) reveal();
    render(Math.min(t, end));
    if (t >= end) { done = true; finish(true); } else raf = requestAnimationFrame(step);
  };
  document.fonts.ready.then(() => {
    if (done) return;
    measureUp();                                  // the fonts change the card's height
    t0 = performance.now();
    s.skipBefore(0);
    if (audible) soundTrack(bus.ctx.currentTime);
    label();
    raf = requestAnimationFrame(step);
  });
}

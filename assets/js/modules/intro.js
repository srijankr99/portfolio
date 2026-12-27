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
// Skip, a click, a tap, the wheel or a key ends it at once.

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
  box.style.cssText = `opacity:${opacity};width:${w}px;height:${h}px;transform:translate(${x}px,${y}px);rotate:${rotate}deg`;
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
  let S = 1, cw = 0, ch = 0, left0 = 0, top0 = 0, pullBy = 0;
  let draws = true, presses = true, end = 6.7;

  function measureUp() {
    const real = realCard.getBoundingClientRect();
    const W = card.offsetWidth;
    S = real.width / W || 1;                     // the same size as the card in the hero
    cw = W * S;
    ch = card.offsetHeight * S;
    left0 = (window.innerWidth - cw) / 2;
    top0 = STRAP * S;
    pullBy = 118 * S + 24;
    // on a phone the headline sits below the card, off the first screen: then the cursor leaves after the pull
    draws = h1.getBoundingClientRect().bottom + 10 < window.innerHeight;
    presses = draws && button.getBoundingClientRect().bottom < window.innerHeight;
    end = !draws ? 5.2 : presses ? 6.7 : 6.1;
  }

  // where the card is: dropping in, held and pulled, then springing to its place (`T`, the real card)
  function cardAt(t, T) {
    const y = top0 - (top0 + ch + 60) * spring(t - 0.1, 0.68, 6.2);
    const r = -4.5 * spring(t - 0.1, 0.3, 4.6) * span(t, 0.1, 0.25);
    if (t < RELEASE) return { x: left0, y: y + pullBy * soft(span(t, PULL_FROM, PULL_TO)), r };
    const u = t - RELEASE;
    const side = soft(span(u, 0.05, 1.25));
    return {
      x: mix(left0, T.left, side),
      y: T.top + (top0 + pullBy - T.top) * spring(u, 0.42, 7.2),
      r: -7 * Math.sin(Math.PI * side) + 2.6 * Math.sin(u * 6) * Math.exp(-2.4 * u) * span(u, 0.9, 1.2),
    };
  }

  // the cursor's route: each leg is [start, end, from, to, bend]
  function cursorAt(t, T) {
    const hr = h1.getBoundingClientRect(), br = button.getBoundingClientRect();
    const held = cardAt(Math.min(t, RELEASE), T);
    const grip = [held.x + cw * 0.8, held.y + ch * 0.93];
    const off = [window.innerWidth * 0.82, window.innerHeight + 60];
    const legs = [[0.85, 1.8, off, grip, [150, -40]]];
    if (t > RELEASE) {
      const from = [left0 + cw * 0.8, top0 + pullBy + ch * 0.93];
      if (!draws) {
        legs.push([3.55, 4.4, from, off, [-40, -30]]);
      } else {
        const a = [hr.left - 14, hr.top - 12], z = [hr.right + 14, hr.bottom + 10];
        legs.push([3.45, 4.0, from, a, [-60, -90]], [4.15, 5.0, a, z, [0, 0]]);
        if (presses) {
          const b = [br.left + br.width * 0.72, br.top + br.height * 0.6];
          legs.push([5.15, 5.6, z, b, [50, 30]], [6.05, 6.6, b, [b[0] + 90, b[1] + 130], [40, -20]]);
        } else {
          legs.push([5.3, 6.0, z, off, [60, 20]]);
        }
      }
    }
    let p = off;
    for (const [a, b, from, to, bend] of legs) {
      if (t < a) break;
      const k = soft(span(t, a, b)), arc = Math.sin(Math.PI * k);
      p = [mix(from[0], to[0], k) + bend[0] * arc, mix(from[1], to[1], k) + bend[1] * arc];
    }
    return p;
  }

  const fadeIn = (node, t, at, lift = 14) => {
    const k = out(span(t, at, at + 0.6));
    node.style.opacity = k;
    node.style.translate = `0 ${(1 - k) * lift}px`;
  };

  function render(t) {
    const T = realCard.getBoundingClientRect();
    const c = cardAt(t, T);
    card.style.transform = `translate(${c.x}px, ${c.y}px) scale(${S})`;
    sway.style.rotate = `${c.r}deg`;
    bg.style.opacity = 1 - soft(span(t, RELEASE, RELEASE + 0.9));

    const cx = c.x + cw / 2, ringY = c.y + 2 * S, apexY = ringY - 24 * S;
    const lean = (cx - (left0 + cw / 2)) * 0.02;
    strapL.setAttribute('d', `M${cx - 28 * S - lean} -20 L${cx} ${apexY}`);
    strapR.setAttribute('d', `M${cx + 28 * S - lean} -20 L${cx} ${apexY}`);
    strapL.setAttribute('stroke-width', 5 * S);
    strapR.setAttribute('stroke-width', 5 * S);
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
        const on = span(t, 5.65, 5.75) * (1 - span(t, end - 0.45, end - 0.15));
        show(btnBox, br.left - 6, br.top - 6, br.width + 12, br.height + 12, on, size(br.width, br.height));
        button.style.scale = t > 5.65 && t < 5.95 ? 1 - 0.06 * Math.sin(Math.PI * span(t, 5.65, 5.95)) : '';
      }
    } else {
      copy.forEach((n, i) => fadeIn(n, t, 3.6 + i * 0.12));
    }

    // the cursor leans into its movement and presses in on a click
    const [x, y] = cursorAt(t, T), [px] = cursorAt(Math.max(0, t - 0.05), T);
    const tilt = Math.max(-12, Math.min(12, (x - px) * 0.25));
    const clicks = [CLICK, draws && 4.1, presses && 5.65].filter(Boolean);
    const down = (t > CLICK && t < RELEASE) || (draws && t > 4.1 && t < 5.0);
    const click = clicks.find((k) => t >= k && t < k + 0.45);
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    cursor.style.opacity = span(t, 0.85, 1.05) * (1 - span(t, end - 0.35, end - 0.05));
    cursor.querySelector('svg').style.cssText = `rotate:${tilt}deg;scale:${down ? 0.86 : 1}`;
    const rp = click === undefined ? 1 : span(t, click, click + 0.45);
    cursor.querySelector('b').style.cssText = `scale:${0.3 + rp * 1.3};opacity:${1 - rp}`;
  }

  // ---------- running and ending ----------
  let done = false, raf = 0, revealed = false;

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
    cancelAnimationFrame(raf);
    reveal();
    tidy();
    overlay.style.transition = 'opacity .35s';
    overlay.style.opacity = '0';
    setTimeout(() => finish(landed), 360);
  }

  const width = window.innerWidth;
  const stops = [
    ['pointerdown', jump],
    ['wheel', jump],
    ['keydown', jump],
    ['resize', () => { if (window.innerWidth !== width) jump(); }],   // a turned phone or resized window
  ];
  stops.forEach(([type, fn]) => window.addEventListener(type, fn, true));
  skip.addEventListener('click', jump);

  measureUp();
  render(0);
  document.fonts.ready.then(() => {
    if (done) return;
    measureUp();                                  // the fonts change the card's height
    const t0 = performance.now();
    const step = (now) => {
      if (done) return;
      const t = Math.max(0, (now - t0) / 1000);
      if (t >= RELEASE) reveal();
      render(Math.min(t, end));
      if (t >= end) { done = true; finish(true); } else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  });
}

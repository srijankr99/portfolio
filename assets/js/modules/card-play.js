// card-play.js: the hanging card can be grabbed. Swing it, pull it down, let go and it bounces back.
// Two springs: the angle of the lanyard (a pendulum) and its length (elastic), plus a little lag in the card itself.
export function initCardPlay() {
  const hang = document.querySelector('[data-id-card]');
  if (hang) start(hang);
}

function start(hang) {
  const nudge = hang.querySelector('.id-hang__nudge');
  const stage = hang.closest('.id-stage');
  const card = hang.querySelector('.id-card-wrap');
  const svg = hang.querySelector('.id-strap svg');
  const [left, right] = svg.querySelectorAll('path');
  const clip = svg.querySelector('rect');
  const ring = svg.querySelector('circle');

  const play = document.createElement('div');
  play.className = 'id-play';
  play.append(...nudge.childNodes);
  nudge.append(play);

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_PULL = 170, MAX_ANGLE = 55;
  let angle = 0, spin = 0, pull = 0, speed = 0, tilt = 0, tiltSpin = 0;
  let held = null, frame = 0, last = 0;

  const zoom = () => parseFloat(stage && stage.style.zoom) || 1;
  const anchor = () => { const r = hang.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // the further you pull, the harder it gets
  const rubber = (v, max) => (v < 0 ? -rubber(-v, max / 5) : (max * v) / (max + v * 0.6));

  function draw() {
    play.style.transform = `rotate(${angle.toFixed(2)}deg)`;
    card.style.transform = `translateY(${pull.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
    const y = 132 + pull, w = clamp(5 - pull * 0.012, 3.2, 5.4);   // a stretched strap gets thinner
    const spread = 28 * 280 / (y + 20);              // same line, carried up to y = -300 (off the screen)
    left.setAttribute('d', `M${16 - spread} -300 L44 ${y}`);
    right.setAttribute('d', `M${72 + spread} -300 L44 ${y}`);
    left.setAttribute('stroke-width', w);
    right.setAttribute('stroke-width', w);
    clip.setAttribute('y', 118 + pull);
    ring.setAttribute('cy', 156 + pull);
  }

  function step(dt) {
    if (held) {
      const a = anchor();
      const dx = held.x - a.x, dy = Math.max(40, held.y - a.y);
      const toAngle = clamp((-Math.atan2(dx, dy) * 180) / Math.PI + held.angle, -MAX_ANGLE, MAX_ANGLE);
      const toPull = rubber((Math.hypot(dx, held.y - a.y) - held.length) / zoom(), MAX_PULL);
      // follow the hand quickly, and remember how fast it was moving for the release
      const k = 1 - Math.exp(-dt * 28);
      const na = angle + (toAngle - angle) * k, np = pull + (toPull - pull) * k;
      spin = (na - angle) / dt; speed = (np - pull) / dt; angle = na; pull = np;
    } else {
      spin += (-34 * angle - (calm ? 12 : 1.5) * spin) * dt;
      angle += spin * dt;
      speed += (-210 * pull - (calm ? 29 : 7.5) * speed) * dt;
      pull += speed * dt;
    }
    // the card swings a beat behind the strap
    const want = calm ? 0 : clamp(-spin * 0.045, -12, 12);
    tiltSpin += (140 * (want - tilt) - 8 * tiltSpin) * dt;
    tilt += tiltSpin * dt;
  }

  function tick(now) {
    let dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    while (dt > 0) { const h = Math.min(dt, 1 / 240); step(h); dt -= h; }
    const still = !held && Math.abs(angle) < 0.05 && Math.abs(spin) < 0.5 && Math.abs(pull) < 0.15 && Math.abs(speed) < 1.5 && Math.abs(tilt) < 0.05;
    if (still) { angle = spin = pull = speed = tilt = tiltSpin = 0; }
    draw();
    frame = still ? 0 : requestAnimationFrame(tick);
  }
  const run = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  function grab(x, y) {
    const a = anchor();
    const dx = x - a.x, dy = Math.max(40, y - a.y);
    held = { x, y, sx: x, sy: y, moved: false,
      angle: angle + (Math.atan2(dx, dy) * 180) / Math.PI,
      length: Math.hypot(dx, y - a.y) - pull * zoom() };
    hang.classList.add('is-held');
    run();
  }
  function move(x, y) {
    if (!held) return;
    held.x = x; held.y = y;
    if (Math.hypot(x - held.sx, y - held.sy) > 5) held.moved = true;
  }
  function drop() {
    if (!held) return;
    // a plain tap gives it a little push
    if (!held.moved) { spin += held.sx < anchor().x ? -55 : 55; speed += 120; }
    else { spin = clamp(spin, -320, 320); speed = clamp(speed, -900, 900); }
    if (held.moved) card.addEventListener('click', (e) => e.preventDefault(), { capture: true, once: true });
    held = null;
    hang.classList.remove('is-held');
    hang.dispatchEvent(new CustomEvent('card:release', { bubbles: true }));   // sound.js
    run();
  }

  // A link on the card must stay a link: pressing it never grabs the card, so the click or tap goes through.
  const onLink = (e) => !!e.target.closest('a[href]');

  // mouse and pen
  card.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button !== 0 || onLink(e)) return;
    e.preventDefault();
    card.setPointerCapture(e.pointerId);
    grab(e.clientX, e.clientY);
  });
  card.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') move(e.clientX, e.clientY); });
  card.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') drop(); });
  card.addEventListener('pointercancel', (e) => { if (e.pointerType !== 'touch') drop(); });
  card.addEventListener('dragstart', (e) => e.preventDefault());

  // touch: a quick swipe up or down still scrolls the page. Swipe sideways, or hold for a moment, to grab the card.
  let touch = null, holdTimer = 0;
  card.addEventListener('touchstart', (e) => {
    if (onLink(e)) return;
    const t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY };
    holdTimer = setTimeout(() => { if (touch) grab(touch.x, touch.y); }, 180);
  }, { passive: true });
  card.addEventListener('touchmove', (e) => {
    if (!touch) return;
    const t = e.touches[0];
    if (!held) {
      const dx = Math.abs(t.clientX - touch.x), dy = Math.abs(t.clientY - touch.y);
      if (dx < 6 && dy < 6) return;
      clearTimeout(holdTimer);
      if (dy > dx) { touch = null; return; }   // it is a scroll
      grab(touch.x, touch.y);
    }
    e.preventDefault();
    move(t.clientX, t.clientY);
  }, { passive: false });
  const end = (e) => {
    clearTimeout(holdTimer);
    if (held) { e.preventDefault(); drop(); }
    else if (touch && e.type === 'touchend') { grab(touch.x, touch.y); drop(); e.preventDefault(); }
    touch = null;
  };
  card.addEventListener('touchend', end);
  card.addEventListener('touchcancel', end);
}

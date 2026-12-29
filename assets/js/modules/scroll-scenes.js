// scroll-scenes.js: two scroll-driven pieces on the Spatial Design and Interactions pages.
//  - [data-vision]: the Vision Pro comes apart layer by layer. Only sets --q (0 closed .. 1 fully apart) on the section; CSS does the rest.
//  - [data-thanks]: the closing "Thank you" panel; its letters rise in each time it scrolls into view.
export function initScrollScenes() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vision = document.querySelector('[data-vision]');
  if (vision) {
    const pin = vision.querySelector('.vision__pin');
    const cv = vision.querySelector('.vision__base');
    const ctx = cv.getContext('2d');
    const total = Number(cv.dataset.frames);
    const pad = (n) => String(n).padStart(3, '0');
    const frames = new Array(total);
    const ready = new Array(total).fill(false);
    let started = false, lastKey = '';
    // Phones load every second picture (plus the last): half the download, and the blend below fills the gap.
    const step = window.matchMedia('(max-width: 48rem)').matches ? 2 : 1;
    // A frame counts as ready only once it is decoded, so drawing it never stalls the scroll.
    const load = (i) => {
      if (!frames[i]) {
        const im = new Image();
        im.decoding = 'async';
        im.src = cv.dataset.src.replace('{n}', pad(i + 1));
        const done = () => { ready[i] = true; lastKey = ''; kick(); };
        (im.decode ? im.decode().then(done, done) : (im.onload = done));
        frames[i] = im;
      }
      return frames[i];
    };
    const preload = () => { if (started) return; started = true; for (let i = 0; i < total; i += step) load(i); };
    const nearest = (i) => { for (let k = i; k >= 0; k--) if (ready[k]) return k; for (let k = i; k < total; k++) if (ready[k]) return k; return -1; };
    // Blend the two neighbouring frames by the fractional position, so the turn is continuous rather than stepped.
    const draw = (pos) => {
      const a = Math.min(total - 1, Math.max(0, Math.floor(pos / step) * step));
      const b = Math.min(total - 1, a + step);
      const t = b > a ? Math.min(1, Math.max(0, (pos - a) / (b - a))) : 0;
      const ka = nearest(a), kb = nearest(b);
      if (ka < 0) return;
      const key = ka + ':' + kb + ':' + t.toFixed(3);
      if (key === lastKey) return;
      lastKey = key;
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(frames[ka], 0, 0, cv.width, cv.height);
      if (kb !== ka && t > 0.001) {
        ctx.globalAlpha = t;
        ctx.drawImage(frames[kb], 0, 0, cv.width, cv.height);
        ctx.globalAlpha = 1;
      }
    };
    load(0); load(total - 1);
    const smooth = (t) => t * t * (3 - 2 * t);
    const clamp = (x) => Math.min(1, Math.max(0, x));
    const apply = (p) => {
      const q = smooth(clamp((p - 0.03) / 0.42));      // the layers come apart first
      const f = clamp((p - 0.36) / 0.56);               // then the headset turns to show its lenses
      vision.style.setProperty('--q', q.toFixed(4));
      vision.style.setProperty('--p', p.toFixed(4));
      vision.style.setProperty('--f', f.toFixed(4));
      draw(f * (total - 1));
    };
    let kick = () => {};
    if (reduce) {
      vision.style.setProperty('--f', '1');
      const k = Math.floor(total * 0.8);
      load(k);
      kick = () => draw(k);
    } else {
      // The scroll position is only a target. One loop eases a value toward it, then sets the layers and the
      // headset frame from that same value in the same frame, so the two never drift apart and wheel steps
      // do not show as jumps.
      let target = 0, cur = 0, raf = 0, last = 0;
      const read = () => {
        const r = vision.getBoundingClientRect();
        if (r.top < innerHeight * 3) preload();
        const top = parseFloat(getComputedStyle(pin).top) || 0;
        const span = r.height - pin.offsetHeight;
        target = span > 0 ? clamp((top - r.top) / span) : 0;
      };
      const tick = (now) => {
        raf = 0;
        const dt = Math.min(64, now - (last || now));
        last = now;
        const k = 1 - Math.exp(-dt / 40);               // about 40ms of easing, whatever the frame rate
        cur += (target - cur) * k;
        if (Math.abs(target - cur) < 0.0004) cur = target;
        apply(cur);
        if (cur !== target) raf = requestAnimationFrame(tick); else last = 0;
      };
      kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
      const onScroll = () => { read(); kick(); };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      read(); cur = target; apply(cur);
    }
  }
  const thanks = document.querySelector('[data-thanks]');
  if (thanks) {
    if (!('IntersectionObserver' in window)) { thanks.classList.add('is-in'); return; }
    new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) thanks.classList.add('is-in');
        else thanks.classList.remove('is-in');
      });
    }, { threshold: 0.45 }).observe(thanks);
  }
}

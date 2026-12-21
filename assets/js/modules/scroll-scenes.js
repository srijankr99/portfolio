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
    let started = false, shown = -1;
    const load = (i) => { if (!frames[i]) { const im = new Image(); im.decoding = 'async'; im.src = cv.dataset.src.replace('{n}', pad(i + 1)); im.onload = () => { if (i === want) draw(i, true); }; frames[i] = im; } return frames[i]; };
    const preload = () => { if (started) return; started = true; for (let i = 0; i < total; i++) load(i); };
    let want = 0;
    const draw = (i, force) => {
      let k = i;                                   // nearest frame that has arrived
      while (k >= 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
      if (k < 0 || (k === shown && !force)) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(frames[k], 0, 0, cv.width, cv.height);
      shown = k;
    };
    load(0); load(total - 1);
    const smooth = (t) => t * t * (3 - 2 * t);
    const clamp = (x) => Math.min(1, Math.max(0, x));
    if (reduce) {
      vision.style.setProperty('--f', '1');
      load(Math.floor(total * 0.8)); want = Math.floor(total * 0.8); draw(want, true);
    } else {
      let ticking = false;
      const update = () => {
        ticking = false;
        const r = vision.getBoundingClientRect();
        if (r.top < innerHeight * 2.5) preload();
        const top = parseFloat(getComputedStyle(pin).top) || 0;
        const span = r.height - pin.offsetHeight;
        const p = span > 0 ? clamp((top - r.top) / span) : 0;
        const q = smooth(clamp((p - 0.03) / 0.42));      // the layers come apart first
        const f = clamp((p - 0.36) / 0.56);               // then the headset turns to show its lenses
        vision.style.setProperty('--q', q.toFixed(4));
        vision.style.setProperty('--p', p.toFixed(4));
        vision.style.setProperty('--f', f.toFixed(4));
        want = Math.round(f * (total - 1));
        draw(want);
      };
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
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

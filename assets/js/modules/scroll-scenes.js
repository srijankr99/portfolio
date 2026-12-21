// scroll-scenes.js: two scroll-driven pieces on the Spatial Design and Interactions pages.
//  - [data-vision]: the Vision Pro comes apart layer by layer. Only sets --q (0 closed .. 1 fully apart) on the section; CSS does the rest.
//  - [data-thanks]: the closing "Thank you" panel; its letters rise in each time it scrolls into view.
export function initScrollScenes() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vision = document.querySelector('[data-vision]');
  if (vision && !reduce) {
    const pin = vision.querySelector('.vision__pin');
    let ticking = false;
    const smooth = (t) => t * t * (3 - 2 * t);
    const update = () => {
      ticking = false;
      const r = vision.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const total = r.height - pin.offsetHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, (top - r.top) / total)) : 0;
      const q = smooth(Math.min(1, Math.max(0, (p - 0.05) / 0.8)));
      vision.style.setProperty('--q', q.toFixed(4));
      vision.style.setProperty('--p', p.toFixed(4));
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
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

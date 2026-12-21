// anim-loop.js: the RootX2 logo animation (.rx-anim).
//  - Runs only while on screen, and starts again from the first beat each time it comes back into view.
//  - On a case page (data-pausable) it gets a pause / play button. Cards on the Experiments wall get theirs from craft-masonry.js.
//  - Under prefers-reduced-motion the CSS shows the finished logo and nothing moves.
export function initAnimLoop() {
  const els = [...document.querySelectorAll('.rx-anim, .loop-anim')];
  if (!els.length) return;
  els.forEach((el) => {
    el.classList.add('is-off');
    if (el.hasAttribute('data-pausable')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'craft-pause'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Pause animation');
      b.innerHTML = '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg><svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
      b.addEventListener('click', () => {
        const pausing = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(pausing)); b.setAttribute('aria-label', pausing ? 'Play animation' : 'Pause animation');
        el.classList.toggle('is-paused', pausing);
      });
      el.appendChild(b);
    }
  });
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target;
      if (e.isIntersecting) {
        if (el.dataset.seen) { el.classList.add('is-restart'); void el.offsetWidth; el.classList.remove('is-restart'); }
        el.dataset.seen = '1';
        el.classList.remove('is-off');
      } else el.classList.add('is-off');
    }
  }, { threshold: 0.25 });
  els.forEach((el) => io.observe(el));
}
// craft-masonry.js: the Experiments wall.
//  - Packs the cards with no gaps: each card gets a row span from its rendered height (grid-auto-rows is 1px, see craft.css).
//  - Adds a pause / play button to cards that hold a looping video (the button sits beside the tile, not inside it).
export function initCraftMasonry() {
  const grid = document.querySelector('.craft-grid--masonry');
  if (!grid) return;
  const items = [...grid.children];

  const layout = () => {
    grid.classList.add('is-packed');
    items.forEach((li) => {
      li.style.gridRowEnd = 'auto';
      const h = li.getBoundingClientRect().height + (parseFloat(getComputedStyle(li).marginBottom) || 0);
      li.style.gridRowEnd = 'span ' + Math.ceil(h);
    });
  };
  const pauseIcon = '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
  const playIcon = '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  items.forEach((li) => {
    const v = li.querySelector('video[data-loop]');
    const rx = li.querySelector('.rx-anim, .loop-anim');
    if (!v && !rx) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'craft-pause'; b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', 'Pause animation'); b.innerHTML = pauseIcon + playIcon;
    b.addEventListener('click', () => {
      const pausing = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(pausing));
      b.setAttribute('aria-label', pausing ? 'Play animation' : 'Pause animation');
      if (rx) rx.classList.toggle('is-paused', pausing);
      else if (pausing) { v.dataset.wanted = ''; v.pause(); } else { v.dataset.wanted = '1'; v.play().catch(() => {}); }
    });
    li.appendChild(b);
  });

  layout();
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(grid);
  window.addEventListener('load', layout);
  document.fonts?.ready.then(layout);
}
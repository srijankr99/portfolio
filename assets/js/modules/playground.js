// playground.js: the folder shelf on the Playground page.
//  - A folder opens when the mouse moves onto it, or on focus. On touch the first tap opens it, the second follows the link.
//  - Only the open folder plays its video or animation.
//  - The Spatial Design folder replays that case study's scroll animation; its frames load when it is first opened.
export function initPlayground() {
  const row = document.querySelector('.pg__row');
  if (!row) return;
  const folders = [...row.querySelectorAll('.folder')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let at = -1, startedAt = 0, spatial = null, frame = 0;

  const loadSpatial = (stack) => {
    const canvas = stack.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const frames = Array.from({ length: +canvas.dataset.frames }, (_, i) => {
      const img = new Image();
      img.src = canvas.dataset.src.replace('{n}', String(i + 1).padStart(3, '0'));
      return img;
    });
    const clamp = (x) => Math.min(1, Math.max(0, x));
    const smooth = (x) => x * x * (3 - 2 * x);
    // s runs from 0 (closed headset) to 1 (turned all the way)
    const draw = (s) => {
      stack.style.setProperty('--q', (0.28 * smooth(clamp((s - 0.03) / 0.42))).toFixed(4));
      const img = frames[Math.round(clamp((s - 0.36) / 0.56) * (frames.length - 1))];
      if (img.complete && img.naturalWidth) { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0, canvas.width, canvas.height); }
    };
    frames[0].decode().then(() => draw(0)).catch(() => {});
    return draw;
  };

  const play = (folder) => {
    const stack = folder.querySelector('.vision__stack');
    if (!stack) return;
    spatial = spatial || loadSpatial(stack);
    if (calm) return;
    const tick = (now) => {
      // forward, hold, back, hold
      const x = (Math.max(0, now - startedAt) / 9000) % 1;
      spatial(x < 0.46 ? x / 0.46 : x < 0.58 ? 1 : x < 0.96 ? 1 - (x - 0.58) / 0.38 : 0);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };

  const pick = (i) => {
    if (i === at) return;
    at = i;
    cancelAnimationFrame(frame);
    startedAt = performance.now();
    row.classList.toggle('has-open', i >= 0);
    folders.forEach((folder, k) => {
      const open = k === i;
      folder.classList.toggle('is-open', open);
      folder.querySelectorAll('video').forEach((v) => { if (open && !calm) v.play().catch(() => {}); else v.pause(); });
      folder.querySelectorAll('.rx-anim, .loop-anim').forEach((el) => {
        if (open) { el.classList.remove('is-off'); el.classList.add('is-restart'); void el.offsetWidth; el.classList.remove('is-restart'); }
        el.classList.toggle('is-paused', !open);
      });
      if (open) play(folder);
    });
  };

  folders.forEach((folder, i) => {
    let wasOpen = false;
    folder.querySelectorAll('.rx-anim, .loop-anim').forEach((el) => el.classList.add('is-paused'));
    // only real mouse movement opens a folder, so folders sliding under a still pointer do not
    folder.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pick(i); });
    folder.addEventListener('pointerdown', () => { wasOpen = at === i; });
    folder.addEventListener('focus', () => pick(i));
    // e.detail is 0 for the keyboard, which has already opened the folder by focusing it
    folder.addEventListener('click', (e) => { if (e.detail !== 0 && !wasOpen) { e.preventDefault(); wasOpen = true; pick(i); } });
  });
  row.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pick(-1); });
  row.addEventListener('focusout', (e) => { if (!row.contains(e.relatedTarget)) pick(-1); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') pick(-1); });
}

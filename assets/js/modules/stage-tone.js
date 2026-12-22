// stage-tone.js: gives each .stage the colour of the images inside it, so a picture on a white
// background sits on a white-toned frame and a picture on black sits on black, with no visible box.
// It samples the outer edge of every image; if they all agree the stage takes that colour,
// otherwise (photos, mixed images) the stage keeps its default frame.
export function initStageTone() {
  const stages = [...document.querySelectorAll('.stage')].filter((s) => !s.closest('[data-tone-off]'));
  if (!stages.length) return;
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const N = 32; cv.width = N; cv.height = N;

  const loaded = (img) => new Promise((res) => {
    if (img.complete && img.naturalWidth) return res(img);
    img.addEventListener('load', () => res(img), { once: true });
    img.addEventListener('error', () => res(null), { once: true });
  });
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  const edge = (img) => {
    try {
      ctx.clearRect(0, 0, N, N);
      ctx.drawImage(img, 0, 0, N, N);
      const d = ctx.getImageData(0, 0, N, N).data;
      const px = [];
      for (let i = 0; i < N; i++) {
        for (const [x, y] of [[i, 0], [i, N - 1], [0, i], [N - 1, i]]) {
          const o = (y * N + x) * 4;
          if (d[o + 3] > 200) px.push([d[o], d[o + 1], d[o + 2]]);
        }
      }
      if (px.length < N * 3) return null;
      const med = [0, 1, 2].map((k) => { const a = px.map((p) => p[k]).sort((x, y) => x - y); return a[a.length >> 1]; });
      const near = px.filter((p) => dist(p, med) <= 30).length;
      if (near / px.length < 0.5) return null;
      return med;
    } catch (e) { return null; }
  };

  stages.forEach((stage) => {
    const imgs = [...stage.querySelectorAll('img')];
    if (!imgs.length) return;
    // Decide from the images that have loaded so far, and again whenever another one arrives: lazy images in a
    // sideways scroller may not load until the visitor scrolls, and the stage must not wait for all of them.
    const evaluate = () => {
      const ready = imgs.filter((im) => im.complete && im.naturalWidth);
      const cols = ready.map(edge).filter(Boolean);
      if (!cols.length) return;
      // the colour most images agree on; stragglers keep their own look
      let best = [];
      cols.forEach((c) => { const group = cols.filter((o) => dist(o, c) <= 40); if (group.length > best.length) best = group; });
      if (best.length < Math.max(1, Math.ceil(ready.length * 0.6))) return;
      let m = [0, 1, 2].map((k) => Math.round(best.reduce((s, c) => s + c[k], 0) / best.length));
      if (Math.max(...best.flat()) < 60) m = [0, 1, 2].map((k) => Math.min(...best.map((c) => c[k])));
      stage.style.setProperty('--stage-tone', `rgb(${m[0]} ${m[1]} ${m[2]})`);
      stage.dataset.tone = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) > 150 ? 'light' : 'dark';
    };
    imgs.forEach((im) => { if (!(im.complete && im.naturalWidth)) im.addEventListener('load', evaluate, { once: true }); });
    evaluate();
  });
}

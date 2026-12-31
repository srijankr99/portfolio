const next = () => {
    if (seen && !document.hidden) {
      at = (at + 1) % lines.length;
      flipTo(lines[at]);
    }
    setTimeout(next, HOLD);
  };
  const start = () => setTimeout(next, FIRST);// card-board.js: the short lines on the ID card flip from one to the next, like a departure board.
// The lines live in the card's data-lines attribute: "TOP|BOTTOM;TOP|BOTTOM". The first one is also written in the HTML,
// so there is something to read before this runs, and it is all that shows for people who turn motion off.
const COLS = 16;            // the longest row is 15 letters
const FIRST = 1200;         // the first line has already been seen, so it moves on quickly
const HOLD = 4000;          // how long a line stays
const STEP = 70;            // one flip
const FLIPS = 4;            // random letters before a tile settles
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function initCardBoard() {
  const board = document.querySelector('[data-board]');
  if (!board) return;
  const lines = board.dataset.lines.split(';').map((line) => line.split('|'));
  const centre = (text) => text.padStart(text.length + Math.floor((COLS - text.length) / 2)).padEnd(COLS);

  const rows = [...board.children].map((row) => {
    row.textContent = '';
    return Array.from({ length: COLS }, () => row.appendChild(document.createElement('b')));
  });
  const set = (tile, ch) => { tile.textContent = ch.trim(); };
  const show = (line) => rows.forEach((tiles, r) => [...centre(line[r])].forEach((ch, c) => set(tiles[c], ch)));
  show(lines[0]);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function flipTo(line) {
    rows.forEach((tiles, r) => [...centre(line[r])].forEach((ch, c) => {
      const tile = tiles[c];
      if (tile.textContent === ch.trim()) return;
      let n = 0;
      setTimeout(function turn() {
        const done = ++n > FLIPS;
        set(tile, done ? ch : ABC[Math.floor(Math.random() * ABC.length)]);
        tile.animate([{ transform: 'scaleY(0.2)' }, { transform: 'scaleY(1)' }], STEP);
        if (!done) setTimeout(turn, STEP);
      }, c * 35 + r * 120);           // left to right, top row first
    }));
  }

  // only while the card is on screen and the tab is open
  let seen = true, at = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(board);
  const next = () => {
    if (seen && !document.hidden) {
      at = (at + 1) % lines.length;
      flipTo(lines[at]);
    }
    setTimeout(next, HOLD);
  };
  const start = () => setTimeout(next, FIRST);
  // On a fresh Home visit the opening shows a still copy of the card, so wait until the real one is on screen.
  if (document.documentElement.classList.contains('intro-hold')) document.addEventListener('intro:done', start, { once: true });
  else start();
}

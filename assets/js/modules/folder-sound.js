// folder-sound.js: the Playground shelf. A folder opening is a file set down and a page turning; closing is a softer
// set-down; the photo sliding up on hover is a quick page. Real recordings from Kenney's "RPG Audio" pack (CC0, see
// assets/audio/License.txt). playground.js is left alone: this only watches the folders. The speaker button mutes it.
import { getAudio } from './sound.js?v=6';

const FILES = ['bookFlip1', 'bookFlip2', 'bookFlip3', 'bookPlace1', 'bookPlace2'];
const WEIGHT = [0.94, 1.08, 0.9, 1.05, 0.97, 1.11];   // playback speed per folder, so they do not all sound the same

export function initFolderSound() {
  const row = document.querySelector('.pg__row');
  const audio = row && getAudio();
  if (!audio) return;
  const clips = {};
  FILES.forEach(async (name) => {
    try {
      const data = await (await fetch(new URL(`../../audio/${name}.ogg`, import.meta.url))).arrayBuffer();
      const buffer = await audio.ctx.decodeAudioData(data);
      let peak = 0;
      for (const v of buffer.getChannelData(0)) peak = Math.max(peak, Math.abs(v));
      clips[name] = { buffer, level: peak ? 1 / peak : 1 };       // even the recordings out
    } catch (e) { /* a browser that cannot play the file stays quiet */ }
  });

  const play = (name, rate = 1, gain = 0.3, delay = 0) => {
    const now = getAudio();
    const clip = clips[name];
    if (!now || !now.on || !clip) return;
    const src = now.ctx.createBufferSource(), g = now.ctx.createGain();
    src.buffer = clip.buffer;
    src.playbackRate.value = rate;
    g.gain.value = gain * clip.level * 1.3;
    src.connect(g).connect(now.master);
    src.start(now.ctx.currentTime + delay);
  };

  // on touch screens the browser allows sound when the finger lifts
  window.addEventListener('pointerup', () => getAudio(), { once: true });

  let turn = 0, openAt = -1, closing = 0;
  [...row.querySelectorAll('.folder')].forEach((folder, i) => {
    const w = WEIGHT[i % WEIGHT.length];
    folder.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && !folder.classList.contains('is-open')) play('bookFlip3', 1.2 * w, 0.1);
    });
    new MutationObserver(() => {
      const isOpen = folder.classList.contains('is-open');
      if (isOpen && openAt !== i) {
        openAt = i;
        clearTimeout(closing);
        play('bookPlace1', w, 0.32);
        play(`bookFlip${(turn++ % 3) + 1}`, w, 0.34, 0.12);
      } else if (!isOpen && openAt === i) {
        // wait a moment: moving to the next folder closes this one and opens that one, and only the opening should sound
        closing = setTimeout(() => { openAt = -1; play('bookPlace2', 0.95, 0.3); }, 60);
      }
    }).observe(folder, { attributes: true, attributeFilter: ['class'] });
  });
}
// id-fit.js: scales the hanging ID card to the screen. A plain script placed right after the card's markup, so the card is
// already the right size on the first paint (from a module it showed full size for a moment, then shrank and moved the page).
// modules/id-card.js calls it again when the window changes.
window.fitIdCard = function (stage) {
  var card = stage.querySelector('.id-card-wrap');
  stage.style.zoom = 1;
  var room = window.innerHeight - 24;                            // the strap starts at the very top of the page
  var cap = Number(stage.getAttribute('data-id-max')) || Infinity;   // Home and About share it, so the card is one size
  var scale = Math.min(1, room / stage.scrollHeight, cap / stage.scrollHeight);
  if (card && cap !== Infinity) {
    scale = Math.min(scale, (window.innerWidth * 0.84) / card.offsetWidth);
    // One column (phones): the card takes under half the screen, so the words under it show too.
    if (matchMedia('(max-width: 809.98px)').matches) scale = Math.min(scale, Math.max(0.6, (window.innerHeight * 0.465) / card.offsetHeight));
  }
  stage.style.zoom = scale.toFixed(3);
  stage.parentElement.style.setProperty('--id-zoom', scale.toFixed(3));
};
window.fitIdCard(document.currentScript.closest('.id-stage'));
// The card is on the first screen, so its drop starts now instead of after all the page's modules have loaded.
// (During the Home intro, the intro hands the card over itself.)
if (!document.documentElement.classList.contains('intro-hold')) {
  var hang = document.currentScript.closest('.id-stage').querySelector('[data-id-card]');
  if (hang) hang.classList.add('is-in');
}
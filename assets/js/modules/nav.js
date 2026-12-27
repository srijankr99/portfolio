// nav.js: adds a border to the sticky nav once scrolled, and highlights the current section link.
export function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  // Case studies are listed under both Work and Playground (experiments.html). Remember which of the two you came from, so the
  // case study keeps that tab selected (it is "Work" by default) and moving between case studies does not reset it.
  try {
    const inCase = location.pathname.indexOf('/pages/work/') >= 0;
    if (!inCase) {
      sessionStorage.setItem('navFrom', /experiments\.html$/.test(location.pathname) ? 'experiments' : 'work');
    } else if (sessionStorage.getItem('navFrom') === 'experiments') {
      const exp = nav.querySelector('.nav__links a[href$="experiments.html"]');
      const cur = nav.querySelector('.nav__links a[aria-current]');
      if (exp && cur && cur !== exp) { cur.removeAttribute('aria-current'); exp.setAttribute('aria-current', 'true'); }
    }
  } catch (e) {}

  addMenu(nav);

  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Home: the name is selected while the hero is on screen, and "Work" once the work section has come up.
  const work = document.getElementById('work');
  const workLink = nav.querySelector('.nav__links a[href$="#work"]');
  const nameLink = nav.querySelector('.nav__home');
  if (work && workLink && nameLink && document.querySelector('.hero')) {
    const mark = () => {
      const inWork = work.getBoundingClientRect().top <= window.innerHeight * 0.45;
      const on = inWork ? workLink : nameLink, off = inWork ? nameLink : workLink;
      on.setAttribute('aria-current', 'page');
      off.removeAttribute('aria-current');
    };
    mark();
    window.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
  }

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const targets = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!targets.length || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((a) => {
        if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach((t) => io.observe(t));
}

// Phones: a menu button after the other tools. CSS only shows it, and only hides the links, under 640px.
function addMenu(nav) {
  const tools = nav.querySelector('.nav__tools');
  const list = nav.querySelector('.nav__links');
  if (!tools || !list) return;
  list.id = 'nav-links';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav__menu';
  button.setAttribute('aria-label', 'Menu');
  button.setAttribute('aria-controls', list.id);
  button.setAttribute('aria-expanded', 'false');
  const icon = (name, path) => `<svg class="${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
  button.innerHTML = icon('icon-menu', 'M4 7h16M4 12h16M4 17h16') + icon('icon-close', 'M6 6l12 12M18 6L6 18');
  tools.append(button);
  nav.classList.add('has-menu');

  const set = (open) => { nav.classList.toggle('is-open', open); button.setAttribute('aria-expanded', String(open)); };
  button.addEventListener('click', () => set(!nav.classList.contains('is-open')));
  list.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); button.focus(); } });
  matchMedia('(min-width: 640px)').addEventListener('change', () => set(false));
}
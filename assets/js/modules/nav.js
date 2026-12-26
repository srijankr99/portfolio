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

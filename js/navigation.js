const MENU_LABEL = { open: 'Tutup menu', closed: 'Buka menu' };
const normalize = path => (path.endsWith('/') ? path + 'index.html' : path);

export function initNavigation() {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const backdrop = document.querySelector('[data-nav-backdrop]');
  const closeBtn = document.querySelector('[data-nav-close]');
  if (!button || !nav) return;

  const setOpen = open => {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? MENU_LABEL.open : MENU_LABEL.closed);
    nav.classList.toggle('open', open);
    backdrop?.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-locked', open);
  };

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  closeBtn?.addEventListener('click', () => { setOpen(false); button.focus(); });
  backdrop?.addEventListener('click', () => setOpen(false));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
  nav.querySelectorAll('[data-search-open]').forEach(btn => btn.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); button.focus(); }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && nav.classList.contains('open')) setOpen(false);
  }, { passive: true });

  const header = document.querySelector('.site-header');
  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'back-top-fab';
  fab.setAttribute('aria-label', 'Kembali ke atas');
  fab.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
  document.body.appendChild(fab);

  fab.addEventListener('click', () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  let lockUntil = 0;
  window.addEventListener('scrollend', () => { lockUntil = 0; }, { passive: true });

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 12);
    fab.classList.toggle('is-visible', y > 480);
    if (y < 240 && Date.now() >= lockUntil) {
      nav.querySelectorAll('a[aria-current="true"]').forEach(a => a.removeAttribute('aria-current'));
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Tautan ke bagian pada halaman ini: saat diklik langsung aktif tanpa menyalakan menu yang terlewati. */
  const here = normalize(location.pathname);
  const sectionLinks = new Map();
  nav.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.getAttribute('href'), location.href);
    if (normalize(url.pathname) !== here) return;
    if (url.hash) {
      sectionLinks.set(url.hash.slice(1), link);
      link.addEventListener('click', () => {
        lockUntil = Date.now() + 900;
        nav.querySelectorAll('a[aria-current="true"]').forEach(a => a.removeAttribute('aria-current'));
        link.setAttribute('aria-current', 'true');
      });
    } else {
      link.setAttribute('aria-current', 'page');
    }
  });

  const sections = [...sectionLinks.keys()].map(id => document.getElementById(id)).filter(Boolean);
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    if (Date.now() < lockUntil) return;
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      sectionLinks.forEach(link => link.removeAttribute('aria-current'));
      sectionLinks.get(entry.target.id)?.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(section => observer.observe(section));
}

const MENU_LABEL = { open: 'Tutup menu', closed: 'Buka menu' };

const normalize = path => (path.endsWith('/') ? path + 'index.html' : path);

export function initNavigation() {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (!button || !nav) return;

  const setOpen = open => {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? MENU_LABEL.open : MENU_LABEL.closed);
    nav.classList.toggle('open', open);
  };

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); button.focus(); }
  });

  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Tautan ke halaman ini ditandai. Tautan ke bagian pada halaman ini mengikuti posisi baca. */
  const here = normalize(location.pathname);
  const sectionLinks = new Map();
  nav.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.getAttribute('href'), location.href);
    if (normalize(url.pathname) !== here) return;
    if (url.hash) sectionLinks.set(url.hash.slice(1), link);
    else link.setAttribute('aria-current', 'page');
  });

  const sections = [...sectionLinks.keys()].map(id => document.getElementById(id)).filter(Boolean);
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      sectionLinks.forEach(link => link.removeAttribute('aria-current'));
      sectionLinks.get(entry.target.id)?.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(section => observer.observe(section));
}

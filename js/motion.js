/* Lapisan animasi memakai pustaka Motion (mesin gerak yang sama dengan Framer Motion untuk JavaScript biasa).
   Bila pustaka gagal dimuat atau pengguna memilih reduced motion, semua fungsi di sini
   langsung menampilkan keadaan akhir tanpa gerak, sehingga konten tidak pernah tersembunyi. */

const MOTION_URL = 'https://cdn.jsdelivr.net/npm/motion@12/+esm';

export const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lib = null;

export function loadMotion() {
  if (prefersReduced) return Promise.resolve(null);
  return import(MOTION_URL)
    .then(module => { lib = module; return module; })
    .catch(error => { console.warn('Motion tidak dapat dimuat, animasi dinonaktifkan.', error); return null; });
}

export const motion = () => lib;

const SPRING_SOFT = { type: 'spring', stiffness: 170, damping: 26 };
const SPRING_SNAP = { type: 'spring', stiffness: 420, damping: 36 };

/** Batang tumbuh dari kiri (atau dari tengah pada piramida). */
export function growBars(root) {
  if (!lib || !root) return;
  const fills = root.querySelectorAll('.bar-fill, .stack, .pyr-fill');
  if (!fills.length) return;
  lib.animate(fills, { scaleX: [0, 1] }, { ...SPRING_SOFT, delay: lib.stagger(0.025) });
}

/** Angka berubah halus dari nilai sebelumnya ke nilai baru. */
export function countTo(element, target, format) {
  const from = Number(element.dataset.value ?? 0);
  element.dataset.value = target;
  if (element._count) element._count.stop();
  if (!lib || from === target) { element.textContent = format(target); return; }
  element._count = lib.animate(from, target, {
    duration: 0.7, ease: 'easeOut', onUpdate: value => { element.textContent = format(value); }
  });
}

/** Kotak penanda berpindah antar pilihan, seperti layout animation. */
export function slideTo(element, box, instant = false) {
  const values = { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' };
  if (instant || !lib) { Object.assign(element.style, values); return; }
  lib.animate(element, values, SPRING_SNAP);
}

/** Cincin donat terisi dari nol. shares dalam persen. */
export function animateDonut(svg) {
  const left = svg.querySelector('.donut-l');
  const right = svg.querySelector('.donut-p');
  const l = Number(left.dataset.share);
  const p = Number(right.dataset.share);
  const paint = k => {
    left.setAttribute('stroke-dasharray', `${l * k} ${100 - l * k}`);
    right.setAttribute('stroke-dasharray', `${p * k} ${100 - p * k}`);
    right.setAttribute('stroke-dashoffset', String(-l * k));
  };
  if (!lib) { paint(1); return; }
  paint(0);
  lib.animate(0, 1, { duration: 0.9, ease: [0.22, 1, 0.36, 1], onUpdate: paint });
}

/** Panel baru masuk dengan pegas halus, kartu muncul berurutan. */
export function enterPanel(panel, { stagger = true } = {}) {
  if (!lib) return;
  lib.animate(panel, { opacity: [0, 1], y: [14, 0] }, { type: 'spring', duration: 0.55, bounce: 0 });
  if (stagger) {
    lib.animate(panel.querySelectorAll('.card'), { opacity: [0, 1], y: [18, 0] },
      { type: 'spring', duration: 0.6, bounce: 0, delay: lib.stagger(0.07) });
  }
}

export function pop(element) {
  if (!lib || !element) return;
  lib.animate(element, { opacity: [0, 1], y: [6, 0] }, { type: 'spring', duration: 0.45, bounce: 0 });
}

/** Tombol mengecil saat ditekan lalu kembali dengan pegas. Hanya untuk elemen yang memang bisa difokus. */
export function bindPress(root, selector) {
  if (!lib || !root) return;
  const targets = root.querySelectorAll(selector);
  if (!targets.length) return;
  lib.press(targets, element => {
    lib.animate(element, { scale: 0.95 }, { duration: 0.1 });
    return () => lib.animate(element, { scale: 1 }, { type: 'spring', stiffness: 520, damping: 16 });
  });
}

/** Muncul saat masuk layar, sekali saja. Elemen yang sudah terlihat saat halaman dibuka tidak disembunyikan. */
function revealGroup(containerSelector, childSelector) {
  document.querySelectorAll(containerSelector).forEach(container => {
    const rect = container.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) return;
    const children = childSelector ? [...container.querySelectorAll(childSelector)] : [container];
    if (!children.length) return;
    children.forEach(child => { child.style.opacity = '0'; });
    const stop = lib.inView(container, () => {
      lib.animate(children, { opacity: [0, 1], y: [26, 0] },
        { type: 'spring', duration: 0.75, bounce: 0, delay: lib.stagger(0.06, { startDelay: 0.04 }) });
      stop();
    }, { amount: 0.15 });
  });
}

export function initReveal() {
  if (!lib) return;
  [
    ['.section-head', ':scope > *'],
    ['.timeline', 'li'],
    ['.profile-region', ':scope > *'],
    ['.borders', ':scope > *'],
    ['.map-figure', null],
    ['.land-and-dusun', ':scope > .card'],
    ['.vision', ':scope > *'],
    ['.mission-items', 'li'],
    ['.org-figure', null],
    ['.leaders', ':scope > *'],
    ['.potential-stack', '.potential-primary, .potential-item'],
    ['.contact-detail', ':scope > *'],
    ['.map-slot', null]
  ].forEach(([container, child]) => revealGroup(container, child));

  const land = document.getElementById('lahan-chart');
  if (land) {
    const stopLand = lib.inView(land, () => { growBars(land); stopLand(); }, { amount: 0.2 });
  }
  const dash = document.getElementById('dash');
  if (dash) {
    const stopDash = lib.inView(dash, () => {
      const panel = document.getElementById('dash-panel');
      if (panel) {
        growBars(panel);
        panel.querySelectorAll('.donut').forEach(animateDonut);
      }
      stopDash();
    }, { amount: 0.15 });
  }
}

/** Garis kemajuan baca di bawah header. */
export function initScrollProgress() {
  const bar = document.querySelector('.scroll-progress');
  if (!lib || !bar) return;
  lib.scroll(lib.animate(bar, { scaleX: [0, 1] }, { ease: 'linear' }));
}

export function initPress() {
  bindPress(document, '.button-primary, .button-secondary, .nav-contact, .dialog-close, .link-button, .text-link, .tabs button, .menu-toggle, .zoom-btn, .showcase-metric, .mini-dusun');
}

/** Efek sorotan halus mengikuti kursor (pola MagicCard), animasi angka (NumberTicker), dan pintasan dusun pada Hero Showcase. */
export function initHeroShowcase() {
  const card = document.querySelector('[data-spotlight]');
  if (card && window.matchMedia('(pointer: fine)').matches) {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
      card.style.setProperty('--spot-o', '1');
    });
    card.addEventListener('pointerleave', () => card.style.setProperty('--spot-o', '0'));
  }

  /* Klik mini bar dusun di Hero langsung mengaktifkan filter dusun tersebut di dasbor. */
  document.querySelectorAll('[data-jump-dusun]').forEach(link => {
    link.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('desa:navigate', { detail: { dusun: link.dataset.jumpDusun, tab: 'penduduk' } }));
    });
  });

  if (!lib) return;
  document.querySelectorAll('[data-ticker]').forEach(el => {
    const target = Number(el.dataset.ticker);
    const dec = Number(el.dataset.tickerDec || 0);
    el.dataset.value = '0';
    countTo(el, target, v => Number(v).toLocaleString('id-ID', { minimumFractionDigits: dec, maximumFractionDigits: dec }));
  });
  const fills = document.querySelectorAll('.hero-showcase .md-fill');
  if (fills.length) {
    lib.animate(fills, { scaleX: [0, 1] }, { ...SPRING_SOFT, delay: lib.stagger(0.06, { startDelay: 0.2 }) });
  }
}

/** Gerak pegas halus saat kursor melayang di atas kartu interaktif (tidak diterapkan pada logo). */
export function initHover() {
  if (!lib || !window.matchMedia('(pointer: fine)').matches) return;
  const lift = { type: 'spring', stiffness: 340, damping: 24 };
  lib.hover('.potential-item, .showcase-metric, .map-figure, .org-figure', element => {
    lib.animate(element, { y: -3 }, lift);
    return () => lib.animate(element, { y: 0 }, lift);
  });
}

/** Kedalaman paralaks sangat tipis mengikuti posisi gulir pada blok sorotan utama. */
export function initScrollDepth() {
  if (!lib || window.innerWidth < 900) return;
  document.querySelectorAll('.vision, .potential-primary').forEach(element => {
    lib.scroll(lib.animate(element, { y: [14, -10] }, { ease: 'linear' }), { target: element });
  });
}

import { initNavigation } from './navigation.js';
import { initDashboard } from './dashboard.js';
import { initProfile } from './profile.js';
import { initMapDialog } from './map-dialog.js';
import { loadMotion, initReveal, initScrollProgress, initPress, initHover, initHeroShowcase } from './motion.js';
import { initAtmosphere } from './atmosphere.js';
import { initSearch } from './search.js';
import { initCopyButtons } from './toast.js';

/* Pustaka animasi dimuat bersamaan dengan bagian halaman, tetapi tidak pernah menahan tampilan. */
const motionReady = loadMotion();
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const SPLASH_MIN_MS = 1600;
const startedAt = performance.now();

/* Layar pembuka tampil minimal sebentar agar animasinya selesai, lalu memudar. Hanya tampil sekali per sesi. */
function finishSplash() {
  const root = document.documentElement;
  const splash = document.getElementById('splash');
  if (!splash || root.classList.contains('no-splash')) {
    splash?.remove();
    root.classList.add('splash-done');
    return;
  }
  const remaining = Math.max(0, SPLASH_MIN_MS - (performance.now() - startedAt));
  setTimeout(() => {
    splash.classList.add('is-done');
    root.classList.add('splash-done');
    try { sessionStorage.setItem('splash-seen', '1'); } catch (error) { /* penyimpanan dinonaktifkan */ }
    splash.addEventListener('transitionend', () => splash.remove(), { once: true });
    setTimeout(() => splash.remove(), 1500);
  }, remaining);
}

async function loadSections() {
  /* Bila index.html sudah digabungkan melalui build.js, tidak ada placeholder [data-include] sehingga tidak perlu fetch. */
  const placeholders = [...document.querySelectorAll('[data-include]')];
  if (placeholders.length) {
    const results = await Promise.allSettled(placeholders.map(async placeholder => {
      const file = placeholder.dataset.include;
      const response = await fetch(file);
      if (!response.ok) throw new Error('Tidak dapat memuat ' + file + ' (' + response.status + ')');
      placeholder.outerHTML = await response.text();
    }));

    results.forEach((result, index) => {
      if (result.status !== 'rejected') return;
      const placeholder = placeholders[index];
      console.error(result.reason);
      placeholder.classList.remove('include-loading');
      placeholder.removeAttribute('role');
      placeholder.innerHTML = '<p class="include-error">Bagian halaman tidak dapat dimuat: ' +
        placeholder.dataset.include + '. Muat ulang halaman untuk mencoba lagi.</p>';
    });
  }

  initNavigation();
  initProfile();
  initDashboard();
  initMapDialog();
  initSearch();
  initCopyButtons();
  initAtmosphere();
  finishSplash();

  /* Bagian halaman dimuat secara asinkron, jadi arahkan ulang ke #hash setelah DOM lengkap. */
  if (location.hash) {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
    }
  }

  const lib = await Promise.race([motionReady, wait(3000)]);
  if (lib) {
    initScrollProgress();
    initReveal();
    initHover();
  }
  initHeroShowcase();
  initPress();
}

loadSections();

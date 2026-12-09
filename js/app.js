import { initNavigation } from './navigation.js';
import { initDashboard } from './dashboard.js';
import { initProfile } from './profile.js';
import { initMapDialog } from './map-dialog.js';
import { loadMotion, initReveal, initScrollProgress, initPress } from './motion.js';

/* Pustaka animasi dimuat bersamaan dengan bagian halaman, tetapi tidak pernah menahan tampilan. */
const motionReady = loadMotion();
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function loadSections() {
  const placeholders = [...document.querySelectorAll('[data-include]')];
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

  initNavigation();
  initProfile();
  initDashboard();
  initMapDialog();

  const lib = await Promise.race([motionReady, wait(3000)]);
  if (lib) {
    initScrollProgress();
    initReveal();
  }
  initPress();
}

loadSections();

import { motion } from './motion.js';

/* Dialog gambar (peta wilayah dan bagan struktur organisasi): Escape menutup, fokus kembali ke tombol. */
export function initMapDialog() {
  document.querySelectorAll('[data-dialog-open]').forEach(opener => {
    const dialog = document.getElementById(opener.dataset.dialogOpen);
    if (!dialog || typeof dialog.showModal !== 'function') {
      opener.setAttribute('hidden', '');
      return;
    }
    opener.addEventListener('click', () => {
      dialog.showModal();
      motion()?.animate(dialog, { opacity: [0, 1], scale: [0.95, 1] }, { type: 'spring', duration: 0.45, bounce: 0.15 });
    });
    dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  });
}

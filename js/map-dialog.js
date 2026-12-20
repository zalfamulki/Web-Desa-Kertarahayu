import { motion } from './motion.js';

const ZOOM_MIN = 100;
const ZOOM_MAX = 500;
const ZOOM_STEP = 50;

/** Mengikat kontrol zoom (perbesar, perkecil, reset, klik ganda, geser/pan, dan Ctrl+scroll) pada satu gambar di dalam wadah gulir. */
function bindZoom({ img, stage, outBtn, inBtn, resetBtn, levelEl }) {
  let zoom = ZOOM_MIN;
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let startLeft = 0;
  let startTop = 0;

  const apply = (next, { keepCenter = true } = {}) => {
    const prevZoom = zoom;
    const clamped = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, next));
    const ratio = stage && keepCenter && prevZoom !== clamped ? clamped / prevZoom : null;
    const centerX = ratio ? stage.scrollLeft + stage.clientWidth / 2 : 0;
    const centerY = ratio ? stage.scrollTop + stage.clientHeight / 2 : 0;

    zoom = clamped;
    img.style.width = zoom + '%';
    img.style.maxWidth = 'none';
    if (levelEl) levelEl.textContent = zoom + '%';
    if (outBtn) outBtn.disabled = zoom <= ZOOM_MIN;
    if (inBtn) inBtn.disabled = zoom >= ZOOM_MAX;
    if (resetBtn) resetBtn.disabled = zoom === ZOOM_MIN;
    if (stage) {
      stage.classList.toggle('is-zoomed', zoom > ZOOM_MIN);
      if (ratio) {
        stage.scrollLeft = Math.max(0, centerX * ratio - stage.clientWidth / 2);
        stage.scrollTop = Math.max(0, centerY * ratio - stage.clientHeight / 2);
      }
    }
  };

  outBtn?.addEventListener('click', () => apply(zoom - ZOOM_STEP));
  inBtn?.addEventListener('click', () => apply(zoom + ZOOM_STEP));
  resetBtn?.addEventListener('click', () => {
    apply(ZOOM_MIN, { keepCenter: false });
    if (stage) { stage.scrollLeft = 0; stage.scrollTop = 0; }
  });
  img.addEventListener('dblclick', () => {
    if (moved) return;
    apply(zoom === ZOOM_MIN ? 200 : ZOOM_MIN);
  });
  img.addEventListener('dragstart', event => event.preventDefault());

  if (stage) {
    stage.addEventListener('wheel', event => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      apply(zoom + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP));
    }, { passive: false });

    stage.addEventListener('pointerdown', event => {
      if (zoom <= ZOOM_MIN || event.button !== 0) return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startY = event.clientY;
      startLeft = stage.scrollLeft;
      startTop = stage.scrollTop;
      stage.classList.add('is-dragging');
      stage.setPointerCapture?.(event.pointerId);
    });

    stage.addEventListener('pointermove', event => {
      if (!dragging) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
      stage.scrollLeft = startLeft - dx;
      stage.scrollTop = startTop - dy;
    });

    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
    };
    stage.addEventListener('pointerup', stopDrag);
    stage.addEventListener('pointercancel', stopDrag);
  }

  apply(ZOOM_MIN, { keepCenter: false });
  return { reset: () => { apply(ZOOM_MIN, { keepCenter: false }); if (stage) { stage.scrollLeft = 0; stage.scrollTop = 0; } } };
}

/** Membungkus gambar dialog dengan bilah kontrol zoom agar semua peta dan bagan bisa diperbesar dengan jelas. */
function enhanceDialog(dialog) {
  const img = dialog.querySelector('img');
  const closeBtn = dialog.querySelector('[data-close]');
  if (!img || !closeBtn) return null;

  const bar = document.createElement('div');
  bar.className = 'dialog-bar';
  bar.innerHTML = `
    <div class="zoom-controls" role="group" aria-label="Kontrol perbesaran gambar">
      <button type="button" class="zoom-btn" data-zoom-out aria-label="Perkecil gambar">−</button>
      <span class="zoom-level" data-zoom-level aria-live="polite">100%</span>
      <button type="button" class="zoom-btn" data-zoom-in aria-label="Perbesar gambar">+</button>
      <button type="button" class="zoom-btn zoom-reset" data-zoom-reset>Reset</button>
    </div>`;
  bar.appendChild(closeBtn);

  const stage = document.createElement('div');
  stage.className = 'zoom-stage';
  const media = img.closest('picture') || img;
  media.before(bar);
  media.before(stage);
  stage.appendChild(media);

  return bindZoom({
    img, stage,
    outBtn: bar.querySelector('[data-zoom-out]'),
    inBtn: bar.querySelector('[data-zoom-in]'),
    resetBtn: bar.querySelector('[data-zoom-reset]'),
    levelEl: bar.querySelector('[data-zoom-level]')
  });
}

/** Mengaktifkan kontrol zoom pada wadah peta mitigasi secara otomatis begitu tag <img> dipasang. */
function initInlineViewers() {
  document.querySelectorAll('[data-zoom-viewer]').forEach(viewer => {
    const stage = viewer.querySelector('[data-zoom-stage]');
    const img = stage?.querySelector('img');
    const outBtn = viewer.querySelector('[data-zoom-out]');
    const inBtn = viewer.querySelector('[data-zoom-in]');
    const resetBtn = viewer.querySelector('[data-zoom-reset]');
    const levelEl = viewer.querySelector('[data-zoom-level]');
    const fullBtn = viewer.querySelector('[data-dialog-open]');

    if (!img) return;
    stage.classList.add('has-map');
    [outBtn, inBtn, resetBtn, fullBtn].forEach(btn => { if (btn) btn.disabled = false; });

    if (fullBtn) {
      const targetDialog = document.getElementById(fullBtn.dataset.dialogOpen);
      const dialogImg = targetDialog?.querySelector('img');
      if (dialogImg) {
        dialogImg.src = img.currentSrc || img.getAttribute('src');
        if (img.alt) dialogImg.alt = img.alt;
      }
    }
    bindZoom({ img, stage, outBtn, inBtn, resetBtn, levelEl });
  });
}

/* Dialog gambar (peta wilayah, bagan struktur organisasi, dan peta mitigasi): Escape menutup, fokus kembali ke tombol. */
export function initMapDialog() {
  initInlineViewers();

  const controllers = new Map();
  document.querySelectorAll('dialog.map-dialog').forEach(dialog => {
    controllers.set(dialog, enhanceDialog(dialog));
    dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  });

  document.querySelectorAll('[data-dialog-open]').forEach(opener => {
    const dialog = document.getElementById(opener.dataset.dialogOpen);
    if (!dialog || typeof dialog.showModal !== 'function') {
      opener.setAttribute('hidden', '');
      return;
    }
    opener.addEventListener('click', () => {
      if (opener.disabled) return;
      controllers.get(dialog)?.reset();
      dialog.showModal();
      motion()?.animate(dialog, { opacity: [0, 1], scale: [0.96, 1] }, { type: 'spring', duration: 0.42, bounce: 0.12 });
    });
  });
}

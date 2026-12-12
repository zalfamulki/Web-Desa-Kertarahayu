import { motion } from './motion.js';

let container = null;

function getContainer() {
  if (container) return container;
  container = document.createElement('div');
  container.className = 'toast-stack';
  container.setAttribute('role', 'status');
  container.setAttribute('aria-live', 'polite');
  document.body.appendChild(container);
  return container;
}

export function showToast(message) {
  const stack = getContainer();
  const item = document.createElement('div');
  item.className = 'toast';
  item.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${message}</span>`;
  stack.appendChild(item);

  motion()?.animate(item, { opacity: [0, 1], y: [14, 0] }, { type: 'spring', duration: 0.4, bounce: 0.1 });

  setTimeout(() => {
    const lib = motion();
    if (lib) {
      lib.animate(item, { opacity: 0, y: 10 }, { duration: 0.22 }).finished.then(() => item.remove());
    } else {
      item.remove();
    }
  }, 2600);
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  area.remove();
}

export function initCopyButtons() {
  document.addEventListener('click', async event => {
    const btn = event.target.closest('[data-copy]');
    if (!btn) return;
    const text = btn.dataset.copy;
    const label = btn.dataset.copyLabel || 'Teks';
    try {
      await copyText(text);
      const original = btn.dataset.originalText || btn.textContent;
      btn.dataset.originalText = original;
      btn.textContent = 'Tersalin';
      btn.classList.add('is-copied');
      showToast(`${label} disalin`);
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
      }, 1800);
    } catch {
      showToast('Gagal menyalin. Silakan salin secara manual.');
    }
  });
}

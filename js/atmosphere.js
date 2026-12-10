/* Partikel organik statis (tidak bergerak) di tepi luar layar agar memberi aksen halus tanpa pernah menghalangi teks. */

const COLORS = [
  'rgba(25, 98, 70, 0.18)',   /* hijau daun */
  'rgba(184, 86, 26, 0.15)',  /* terakota hangat */
  'rgba(22, 130, 196, 0.14)', /* biru air/kubah */
  'rgba(214, 168, 42, 0.20)'  /* kuning padi */
];

/* Posisi deterministik di margin kiri dan kanan layar (< 6% atau > 94%) supaya area konten selalu bersih. */
const SEEDS = [
  [0.022, 0.14, 3.2, 0, true, 0.4],
  [0.045, 0.29, 2.2, 1, false, 0],
  [0.018, 0.48, 2.8, 2, true, -0.5],
  [0.050, 0.66, 2.4, 3, false, 0],
  [0.026, 0.84, 3.0, 0, true, 0.8],
  [0.976, 0.18, 3.0, 3, true, -0.4],
  [0.952, 0.36, 2.2, 0, false, 0],
  [0.980, 0.54, 3.1, 1, true, 0.6],
  [0.956, 0.72, 2.3, 2, false, 0],
  [0.972, 0.88, 2.8, 0, true, -0.7]
];

export function initAtmosphere() {
  const canvas = document.createElement('canvas');
  canvas.className = 'atmosphere-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }

  const paint = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    /* Di layar ponsel sempit tidak perlu partikel di tepi agar ruang baca tetap lega. */
    if (width < 900) return;

    for (const [rx, ry, r, colorIdx, isLeaf, rot] of SEEDS) {
      ctx.save();
      ctx.translate(rx * width, ry * height);
      ctx.fillStyle = COLORS[colorIdx];
      if (isLeaf) {
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.6, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  paint();
  window.addEventListener('resize', paint, { passive: true });
}

/* Pembuat grafik berbasis HTML dan SVG agar nilai tetap terbaca oleh pembaca layar. */

export const fmt = value => Number(value).toLocaleString('id-ID');
export const fmtDec = (value, digits = 1) =>
  Number(value).toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const pct = (part, whole, digits = 1) => fmtDec((part / whole) * 100, digits) + '%';

/** Batang tunggal. items: [label, nilai]. */
export function bars(items, { total, unit = '' } = {}) {
  const top = Math.max(...items.map(item => item[1]));
  const rows = items.map(([label, value]) => {
    const width = top ? (value / top) * 100 : 0;
    const share = total ? `<span class="bar-share">${pct(value, total)}</span>` : '';
    return `<li class="bar-row">
      <span class="bar-label">${label}</span>
      <span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${width}%"></span></span>
      <span class="bar-value">${fmt(value)}${unit ? ' ' + unit : ''}${share}</span>
    </li>`;
  });
  return `<ul class="bars">${rows.join('')}</ul>`;
}

/** Batang bertumpuk laki-laki dan perempuan per dusun. Dusun terpilih diberi tanda. */
export function genderBars(rows, { selectedId } = {}) {
  const top = Math.max(...rows.map(row => row.l + row.p));
  const items = rows.map(row => {
    const total = row.l + row.p;
    const selected = row.id === selectedId;
    return `<li class="bar-row${selected ? ' is-selected' : ''}"${selected ? ' aria-current="true"' : ''}>
      <span class="bar-label">${row.nama}</span>
      <span class="bar-track" aria-hidden="true">
        <span class="stack" style="width:${(total / top) * 100}%">
          <span class="seg seg-l" style="flex:${row.l}"></span><span class="seg seg-p" style="flex:${row.p}"></span>
        </span>
      </span>
      <span class="bar-value">${fmt(total)}<span class="bar-share">L ${fmt(row.l)} / P ${fmt(row.p)}</span></span>
    </li>`;
  });
  return `<ul class="bars">${items.join('')}</ul>`;
}

/** Piramida penduduk. rows: [label, laki-laki, perempuan], dari muda ke tua. Baris bisa difokus untuk membaca rincian. */
export function pyramid(rows) {
  const top = Math.max(...rows.flatMap(row => [row[1], row[2]]));
  const items = [...rows].reverse().map(([label, l, p]) => `
    <li class="pyr-row" tabindex="0" data-age="${label}" data-l="${l}" data-p="${p}">
      <span class="pyr-val pyr-val-l">${fmt(l)}</span>
      <span class="pyr-side pyr-left" aria-hidden="true"><span class="pyr-fill seg-l" style="width:${(l / top) * 100}%"></span></span>
      <span class="pyr-age">${label}</span>
      <span class="pyr-side pyr-right" aria-hidden="true"><span class="pyr-fill seg-p" style="width:${(p / top) * 100}%"></span></span>
      <span class="pyr-val pyr-val-p">${fmt(p)}</span>
    </li>`);
  return `<ul class="pyramid">${items.join('')}</ul>`;
}

/** Cincin laki-laki dan perempuan. Menggarisbawahi komposisi dengan angka total di tengah. */
export function donut(l, p, { unit = 'jiwa', labelL = 'Laki-laki', labelP = 'Perempuan' } = {}) {
  const total = l + p;
  const sl = (l / total) * 100;
  const sp = (p / total) * 100;
  const ring = (cls, share, offset, label, value) =>
    `<circle class="donut-seg ${cls}" cx="21" cy="21" r="15.9155" fill="none" stroke-width="6" tabindex="0"
      stroke-dasharray="${share} ${100 - share}" stroke-dashoffset="${offset}" transform="rotate(-90 21 21)"
      aria-label="${label}: ${fmt(value)} (${fmtDec(share)}%)"
      data-share="${share}" data-label="${label}" data-value="${fmt(value)}" data-pct="${fmtDec(share)}%"></circle>`;
  return `
    <div class="donut-wrap">
      <div class="donut-box">
        <svg class="donut" viewBox="0 0 42 42" role="img" aria-label="${labelL} ${fmt(l)}, ${labelP} ${fmt(p)}">
          <circle class="donut-track" cx="21" cy="21" r="15.9155" fill="none" stroke-width="6"></circle>
          ${ring('donut-l', sl, 0, labelL, l)}
          ${ring('donut-p', sp, -sl, labelP, p)}
        </svg>
        <div class="donut-center" aria-hidden="true">
          <strong data-donut-main>${fmt(total)}</strong>
          <span data-donut-sub>${unit}</span>
        </div>
      </div>
      <ul class="donut-legend">
        <li><span class="key seg-l"></span>${labelL}<strong>${fmt(l)}</strong><em>${fmtDec(sl)}%</em></li>
        <li><span class="key seg-p"></span>${labelP}<strong>${fmt(p)}</strong><em>${fmtDec(sp)}%</em></li>
      </ul>
    </div>`;
}

/** Daftar nilai sederhana: pasangan label dan angka. */
export function figures(items) {
  const rows = items.map(([label, value]) => `<div class="figure-row"><dt>${label}</dt><dd>${fmt(value)}</dd></div>`);
  return `<dl class="figure-list">${rows.join('')}</dl>`;
}

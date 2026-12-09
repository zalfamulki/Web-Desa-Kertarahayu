import { dusun, lahan, luasWilayahM2, mataAir } from './data.js';
import { fmt, fmtDec, bars } from './charts.js';

const hectare = m2 => m2 / 10000;

export function initProfile() {
  const landChart = document.getElementById('lahan-chart');
  if (landChart) {
    const items = lahan.map(([label, m2]) => [label, Number(hectare(m2).toFixed(1))]);
    const listed = lahan.reduce((total, [, m2]) => total + m2, 0);
    landChart.innerHTML = bars(items, { unit: 'ha' }) +
      `<p class="card-hint">Jumlah rincian peruntukan ${fmtDec(hectare(listed))} ha berbeda dengan luas wilayah ${fmtDec(hectare(luasWilayahM2))} ha. Angka ditampilkan sesuai catatan desa. Terdapat ${mataAir} titik mata air.</p>`;
  }

  const table = document.getElementById('dusun-body');
  if (table) {
    table.innerHTML = dusun.map(d => `
      <tr><th scope="row">${d.nama}</th><td>${fmtDec(hectare(d.luasM2))}</td><td>${d.rw}</td><td>${d.rt}</td><td>${fmt(d.l + d.p)}</td><td>${d.kepalaWilayah}</td></tr>`).join('');
    const total = dusun.reduce((acc, d) => ({ m2: acc.m2 + d.luasM2, rw: acc.rw + d.rw, rt: acc.rt + d.rt, pop: acc.pop + d.l + d.p }), { m2: 0, rw: 0, rt: 0, pop: 0 });
    document.getElementById('dusun-foot').innerHTML =
      `<tr><th scope="row">Jumlah</th><td>${fmtDec(hectare(total.m2))}</td><td>${total.rw}</td><td>${total.rt}</td><td>${fmt(total.pop)}</td><td></td></tr>`;
  }
}

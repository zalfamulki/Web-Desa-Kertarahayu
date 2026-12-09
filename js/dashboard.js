import {
  dusun, summarize, umur, pekerjaan, pendidikan, pekerjaanKK, statusKK,
  usiaSekolah, ternak, rumah, sarana
} from './data.js';
import { fmt, fmtDec, pct, bars, genderBars, pyramid, donut, figures } from './charts.js';
import { growBars, countTo, slideTo, animateDonut, enterPanel, pop } from './motion.js';

const TABS = [
  { id: 'penduduk', label: 'Penduduk' },
  { id: 'keluarga', label: 'Keluarga' },
  { id: 'ekonomi', label: 'Ekonomi dan pendidikan' },
  { id: 'sarana', label: 'Sarana dan ternak' }
];

const state = { dusun: 'all', tab: 'penduduk' };
const TOTAL_PENDUDUK = summarize('all').jml;
const PYRAMID_HINT = 'Arahkan kursor atau fokus pada satu baris untuk melihat rincian kelompok umur.';

const desaOnly = () => state.dusun === 'all' ? '' : `
  <p class="scope-note">Data pada bagian ini dicatat untuk seluruh desa dan tidak dipilah per dusun.
  <button type="button" class="link-button" data-reset-filter>Kembali ke seluruh desa</button></p>`;

/* ---------- Kerangka tetap: pemilih dusun, ringkasan angka, tab ---------- */

function selectorMarkup() {
  const all = summarize('all');
  const options = [{ id: 'all', nama: 'Seluruh desa', l: all.l, p: all.p }, ...dusun];
  return `
    <legend>Tampilkan data untuk</legend>
    <div class="dusun-options" id="dusun-options">
      <span class="dusun-pill" aria-hidden="true"></span>
      ${options.map(o => `
        <input type="radio" name="dusun" id="dusun-${o.id}" value="${o.id}"${o.id === state.dusun ? ' checked' : ''}>
        <label for="dusun-${o.id}">
          <span class="dc-name">${o.nama}</span>
          <span class="dc-num">${fmt(o.l + o.p)}<small>jiwa</small></span>
          <span class="dc-bar" aria-hidden="true"><i class="seg-l" style="flex:${o.l}"></i><i class="seg-p" style="flex:${o.p}"></i></span>
        </label>`).join('')}
    </div>`;
}

const kpiMarkup = `
  <p class="kpis-title"><strong data-title></strong><span data-note></span></p>
  <dl class="kpi-grid">
    <div class="kpi kpi-main"><dt>Penduduk</dt><dd><span data-kpi="jml">0</span><small>jiwa</small></dd></div>
    <div class="kpi"><dt>Laki-laki</dt><dd><span data-kpi="l">0</span></dd></div>
    <div class="kpi"><dt>Perempuan</dt><dd><span data-kpi="p">0</span></dd></div>
    <div class="kpi"><dt>Kepala keluarga</dt><dd><span data-kpi="kk">0</span></dd></div>
    <div class="kpi"><dt>Luas wilayah</dt><dd><span data-kpi="luas">0</span><small>km²</small></dd></div>
    <div class="kpi"><dt>RW dan RT</dt><dd><span data-kpi="rw">0</span><small>RW</small><span data-kpi="rt">0</span><small>RT</small></dd></div>
  </dl>`;

function tabsMarkup() {
  return `<span class="tab-indicator" aria-hidden="true"></span>` + TABS.map(tab =>
    `<button type="button" role="tab" id="tab-${tab.id}" aria-selected="${tab.id === state.tab}" aria-controls="dash-panel" tabindex="${tab.id === state.tab ? 0 : -1}">${tab.label}</button>`).join('');
}

function updateKpis(root, { animate = true } = {}) {
  const s = summarize(state.dusun);
  const all = summarize('all');
  const values = { jml: s.jml, l: s.l, p: s.p, kk: s.kk, luas: s.luasM2 / 1e6, rw: s.rw, rt: s.rt };
  root.querySelectorAll('[data-kpi]').forEach(el => {
    const key = el.dataset.kpi;
    const format = key === 'luas' ? v => fmtDec(v, 2) : v => fmt(Math.round(v));
    countTo(el, values[key], format);
  });
  const title = root.querySelector('[data-title]');
  title.textContent = s.nama;
  root.querySelector('[data-note]').textContent = state.dusun === 'all'
    ? 'Total seluruh desa'
    : `${pct(s.jml, all.jml)} dari penduduk desa. Kepala wilayah: ${s.kepalaWilayah}.`;
  if (animate) pop(root.querySelector('.kpis-title'));
}

/* ---------- Isi panel ---------- */

function panelPenduduk() {
  const s = summarize(state.dusun);
  const change = s.selisih === 0 ? 'Tidak berubah' : `${s.selisih > 0 ? '+' : '−'}${fmt(Math.abs(s.selisih))} jiwa`;
  return `
    <div class="panel-grid">
      <section class="card" aria-labelledby="h-komposisi">
        <h3 id="h-komposisi">Komposisi penduduk</h3>
        <p class="card-hint">${s.nama}. Arahkan kursor ke cincin untuk melihat angka tiap bagian.</p>
        ${donut(s.l, s.p)}
      </section>
      <section class="card" aria-labelledby="h-indikator">
        <h3 id="h-indikator">Indikator ${s.nama.toLowerCase()}</h3>
        <dl class="spec">
          <div><dt>Rasio jenis kelamin</dt><dd>${fmtDec(s.rasioJK, 2)} laki-laki per 100 perempuan</dd></div>
          <div><dt>Rasio ketergantungan</dt><dd>${fmtDec(s.rasioTanggungan, 2)} penduduk usia anak dan lansia per 100 usia produktif</dd></div>
          <div><dt>Wajib KTP</dt><dd>${fmt(s.ktp)} jiwa</dd></div>
          <div><dt>Perubahan Januari–Juni 2026</dt><dd>${change} (${fmt(s.jan)} menjadi ${fmt(s.jml)})</dd></div>
          <div><dt>Penduduk datang</dt><dd>${fmt(s.datang)} jiwa</dd></div>
          <div><dt>Penduduk pindah</dt><dd>${fmt(s.pindah)} jiwa</dd></div>
        </dl>
      </section>
      <section class="card card-wide" aria-labelledby="h-piramida">
        <h3 id="h-piramida">Piramida penduduk menurut kelompok umur</h3>
        ${desaOnly() || '<p class="card-hint">Kelompok umur dalam tahun, seluruh desa.</p>'}
        <p class="pyr-readout" data-pyr-readout aria-live="polite">${PYRAMID_HINT}</p>
        <p class="pyr-head" aria-hidden="true"><span>Laki-laki</span><span>Umur</span><span>Perempuan</span></p>
        ${pyramid(umur)}
      </section>
    </div>`;
}

function panelKeluarga() {
  const s = summarize(state.dusun);
  const all = summarize('all');
  const kkRows = dusun.map(d => ({ id: d.id, nama: d.nama, l: d.kkL, p: d.kkP }));
  return `
    <div class="panel-grid">
      <section class="card" aria-labelledby="h-kk">
        <h3 id="h-kk">Kepala keluarga menurut jenis kelamin</h3>
        <p class="card-hint">${s.nama}: ${fmt(s.kk)} keluarga, rata-rata ${fmtDec(s.anggotaPerKK, 1)} jiwa per keluarga.</p>
        ${donut(s.kkL, s.kkP, { unit: 'keluarga' })}
      </section>
      <section class="card" aria-labelledby="h-kkdusun">
        <h3 id="h-kkdusun">Kepala keluarga per dusun</h3>
        <p class="card-hint">Dusun yang sedang dipilih diberi warna latar.</p>
        ${genderBars(kkRows, { selectedId: state.dusun })}
        <p class="legend"><span class="key seg-l"></span>Laki-laki <span class="key seg-p"></span>Perempuan</p>
      </section>
      <section class="card" aria-labelledby="h-status">
        <h3 id="h-status">Status perkawinan kepala keluarga</h3>
        ${desaOnly()}
        ${bars(statusKK)}
      </section>
      <section class="card" aria-labelledby="h-kkjob">
        <h3 id="h-kkjob">Pekerjaan kepala keluarga</h3>
        ${desaOnly() || `<p class="card-hint">Dari ${fmt(all.kk)} kepala keluarga seluruh desa.</p>`}
        ${bars(pekerjaanKK, { total: all.kk })}
      </section>
    </div>`;
}

function panelEkonomi() {
  return `
    <div class="panel-grid">
      <section class="card" aria-labelledby="h-job">
        <h3 id="h-job">Penduduk menurut pekerjaan</h3>
        ${desaOnly() || '<p class="card-hint">Dari 3.663 jiwa penduduk. Sektor pertanian menjadi kontributor terbesar perekonomian desa.</p>'}
        ${bars(pekerjaan, { total: TOTAL_PENDUDUK })}
      </section>
      <section class="card" aria-labelledby="h-edu">
        <h3 id="h-edu">Penduduk menurut pendidikan terakhir</h3>
        ${desaOnly() || '<p class="card-hint">Lulusan SD/sederajat mendominasi, disusul SLTP dan SLTA.</p>'}
        ${bars(pendidikan, { total: TOTAL_PENDUDUK })}
      </section>
      <section class="card card-wide" aria-labelledby="h-school">
        <h3 id="h-school">Penduduk usia sekolah</h3>
        ${desaOnly()}
        ${bars(usiaSekolah)}
      </section>
    </div>`;
}

function panelSarana() {
  const slug = title => title.replace(/\W+/g, '');
  const groups = Object.entries(sarana).map(([title, items]) => `
    <section class="card" aria-labelledby="h-${slug(title)}">
      <h3 id="h-${slug(title)}">${title}</h3>
      ${figures(items)}
    </section>`).join('');
  return `
    <div class="panel-grid">
      ${state.dusun === 'all' ? '' : `<div class="card-wide">${desaOnly()}</div>`}
      ${groups}
      <section class="card" aria-labelledby="h-rumah">
        <h3 id="h-rumah">Bangunan tempat tinggal</h3>
        ${bars(rumah)}
      </section>
      <section class="card card-wide" aria-labelledby="h-ternak">
        <h3 id="h-ternak">Populasi hewan ternak (ekor)</h3>
        ${bars(ternak)}
      </section>
    </div>`;
}

const PANELS = { penduduk: panelPenduduk, keluarga: panelKeluarga, ekonomi: panelEkonomi, sarana: panelSarana };

/* ---------- Interaksi pada isi panel ---------- */

function bindPanelHover(panel) {
  const enter = event => {
    const seg = event.target.closest?.('.donut-seg');
    if (seg) {
      const box = seg.closest('.donut-box');
      const main = box.querySelector('[data-donut-main]');
      const sub = box.querySelector('[data-donut-sub]');
      if (!box.dataset.main) { box.dataset.main = main.textContent; box.dataset.sub = sub.textContent; }
      main.textContent = seg.dataset.value;
      sub.textContent = `${seg.dataset.label} ${seg.dataset.pct}`;
      return;
    }
    const row = event.target.closest?.('.pyr-row');
    const readout = panel.querySelector('[data-pyr-readout]');
    if (row && readout) {
      const l = Number(row.dataset.l), p = Number(row.dataset.p);
      readout.textContent = `Usia ${row.dataset.age} tahun: ${fmt(l)} laki-laki dan ${fmt(p)} perempuan, ${pct(l + p, TOTAL_PENDUDUK)} dari seluruh penduduk.`;
      panel.querySelectorAll('.pyr-row.is-active').forEach(r => r.classList.remove('is-active'));
      row.classList.add('is-active');
    }
  };
  const leave = event => {
    const seg = event.target.closest?.('.donut-seg');
    if (seg && !event.relatedTarget?.closest?.('.donut-seg')) {
      const box = seg.closest('.donut-box');
      if (box.dataset.main) {
        box.querySelector('[data-donut-main]').textContent = box.dataset.main;
        box.querySelector('[data-donut-sub]').textContent = box.dataset.sub;
      }
    }
    const row = event.target.closest?.('.pyr-row');
    if (row && !event.relatedTarget?.closest?.('.pyr-row')) {
      const readout = panel.querySelector('[data-pyr-readout]');
      if (readout) readout.textContent = PYRAMID_HINT;
      row.classList.remove('is-active');
    }
  };
  panel.addEventListener('pointerover', enter);
  panel.addEventListener('focusin', enter);
  panel.addEventListener('pointerout', leave);
  panel.addEventListener('focusout', leave);
}

/* ---------- Perakitan ---------- */

export function initDashboard() {
  const dash = document.getElementById('dash');
  if (!dash) return;
  try {
    dash.innerHTML = `
      <fieldset class="dusun-filter" id="dash-filter"></fieldset>
      <div class="kpis" id="dash-kpis" aria-live="polite"></div>
      <div class="tabs" id="dash-tabs" role="tablist" aria-label="Kategori data"></div>
      <div class="tab-panel" id="dash-panel" role="tabpanel"></div>`;
    const filter = dash.querySelector('#dash-filter');
    const kpis = dash.querySelector('#dash-kpis');
    const tabs = dash.querySelector('#dash-tabs');
    const panel = dash.querySelector('#dash-panel');

    filter.innerHTML = selectorMarkup();
    kpis.innerHTML = kpiMarkup;
    tabs.innerHTML = tabsMarkup();
    const pill = filter.querySelector('.dusun-pill');
    const indicator = tabs.querySelector('.tab-indicator');

    const placeMarkers = (instant = false) => {
      const label = filter.querySelector('input:checked + label');
      if (label) slideTo(pill, { left: label.offsetLeft, top: label.offsetTop, width: label.offsetWidth, height: label.offsetHeight }, instant);
      const tab = tabs.querySelector('[aria-selected="true"]');
      if (tab) slideTo(indicator, { left: tab.offsetLeft, top: tab.offsetTop + tab.offsetHeight - 3, width: tab.offsetWidth, height: 3 }, instant);
    };

    const renderPanel = ({ tabChange = false } = {}) => {
      panel.innerHTML = PANELS[state.tab]();
      panel.setAttribute('aria-labelledby', 'tab-' + state.tab);
      growBars(panel);
      panel.querySelectorAll('.donut').forEach(animateDonut);
      if (tabChange) enterPanel(panel);
    };

    bindPanelHover(panel);
    updateKpis(kpis, { animate: false });
    renderPanel();
    placeMarkers(true);
    if (document.fonts?.ready) document.fonts.ready.then(() => placeMarkers(true));
    new ResizeObserver(() => placeMarkers(true)).observe(dash);

    const setDusun = id => {
      if (state.dusun === id) return;
      state.dusun = id;
      const radio = filter.querySelector('#dusun-' + id);
      radio.checked = true;
      placeMarkers();
      updateKpis(kpis);
      renderPanel();
    };
    const setTab = (id, focus = false) => {
      if (state.tab === id && !focus) return;
      state.tab = id;
      tabs.querySelectorAll('[role="tab"]').forEach(button => {
        const active = button.id === 'tab-' + id;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      placeMarkers();
      renderPanel({ tabChange: true });
      if (focus) tabs.querySelector('#tab-' + id).focus();
    };

    filter.addEventListener('change', event => setDusun(event.target.value));
    panel.addEventListener('click', event => {
      if (event.target.closest('[data-reset-filter]')) setDusun('all');
    });
    tabs.addEventListener('click', event => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) setTab(tab.id.replace('tab-', ''));
    });
    tabs.addEventListener('keydown', event => {
      const index = TABS.findIndex(tab => tab.id === state.tab);
      const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: TABS.length - 1 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      setTab(TABS[(moves[event.key] + TABS.length) % TABS.length].id, true);
    });
  } catch (error) {
    console.error(error);
    dash.innerHTML = '<p class="include-error">Data desa tidak dapat ditampilkan. Muat ulang halaman untuk mencoba lagi.</p>';
  }
}

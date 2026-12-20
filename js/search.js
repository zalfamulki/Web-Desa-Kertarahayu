import { dusun } from './data.js';
import { motion } from './motion.js';

const BASE_ITEMS = [
  { group: 'Halaman', title: 'Profil dan sejarah desa', hint: 'Sejarah pemekaran, letak geografis, batas wilayah', target: '#profil', keywords: 'sejarah pemekaran kersagalih batas ketinggian suhu luas lahan' },
  { group: 'Halaman', title: 'Peta wilayah desa', hint: 'Peta dasar Kecamatan Jatiwaras', target: '#profil', keywords: 'peta dasar wilayah peta desa' },
  { group: 'Halaman', title: 'Visi dan misi desa', hint: 'Arah pembangunan 2021–2027 dan 13 misi', target: '#pemerintahan', keywords: 'visi misi pembangunan bumdes kampung cerdas desa sehat' },
  { group: 'Halaman', title: 'Struktur organisasi', hint: 'Kepala Desa H. Holis Marwan dan perangkat desa', target: '#pemerintahan', keywords: 'struktur organisasi perangkat kepala desa sekretaris kasi kaur holis marwan usep' },
  { group: 'Halaman', title: 'Riwayat kepala desa', hint: 'Daftar kepemimpinan sejak 2002 sampai sekarang', target: '#pemerintahan', keywords: 'riwayat kepala desa surachmat farid wildan jajang iskandar holis' },
  { group: 'Halaman', title: 'Potensi desa', hint: 'Pertanian, peternakan, industri rumahan, embung, BUMDes', target: '#potensi', keywords: 'potensi pertanian peternakan mukena opak sale pisang bambu embung wisata bumdes' },
  { group: 'Halaman', title: 'Peta mitigasi bencana', hint: 'Peta Rawan Longsor skala 1:5.000 dengan kontrol zoom', target: '#mitigasi', keywords: 'mitigasi bencana peta rawan longsor zoom' },
  { group: 'Halaman', title: 'Kantor Desa Kertarahayu', hint: 'Dusun Cicariu, Kecamatan Jatiwaras, Tasikmalaya', target: '#kontak', keywords: 'kantor desa alamat kontak lokasi cicariu jarak' },

  { group: 'Dasbor Data', title: 'Data kependudukan & piramida umur', hint: '3.663 jiwa, komposisi L/P, rasio ketergantungan', target: '#data', tab: 'penduduk', dusun: 'all', keywords: 'penduduk jiwa laki perempuan umur piramida ktp migrasi' },
  { group: 'Dasbor Data', title: 'Data kepala keluarga', hint: '1.217 KK, status perkawinan, pekerjaan KK', target: '#data', tab: 'keluarga', dusun: 'all', keywords: 'keluarga kk kawin cerai pekerjaan kepala keluarga' },
  { group: 'Dasbor Data', title: 'Ekonomi dan pendidikan', hint: 'Mata pencaharian, tamatan pendidikan, usia sekolah', target: '#data', tab: 'ekonomi', dusun: 'all', keywords: 'ekonomi pekerjaan buruh petani wiraswasta pendidikan sd smp sma kuliah sekolah' },
  { group: 'Dasbor Data', title: 'Sarana desa dan hewan ternak', hint: 'Masjid, mushola, madrasah, lapangan, ternak, rumah', target: '#data', tab: 'sarana', dusun: 'all', keywords: 'sarana masjid mushola langgar madrasah paud sd lapangan voli bola rumah ternak sapi domba ayam' },
  { group: 'Dasbor Data', title: 'Perbandingan antar dusun', hint: 'Bandingkan 2 dusun secara berdampingan', target: '#data', tab: 'bandingkan', keywords: 'bandingkan perbandingan antar dusun selisih kepadatan' },

  { group: 'Kontak Darurat', title: 'BPBD Kabupaten Tasikmalaya', hint: 'Kantor (0265) 334111 · Pusdalops 0821-2059-4513', target: '#mitigasi', keywords: 'darurat bpbd pusdalops bencana longsor banjir telepon whatsapp' },
  { group: 'Kontak Darurat', title: 'Damkar Kabupaten Tasikmalaya', hint: 'Layanan kebakaran & penyelamatan 0811-2035-113', target: '#mitigasi', keywords: 'damkar pemadam kebakaran darurat' },
  { group: 'Kontak Darurat', title: 'UPTD Puskesmas Jatiwaras & Darurat 110/119/115', hint: 'Jl. Raya Papayan–Cikatomas, Polri, Medis, Basarnas', target: '#mitigasi', keywords: 'puskesmas kesehatan ambulans medis polri basarnas 110 119 115' }
];

const DUSUN_ITEMS = dusun.map(d => ({
  group: 'Dusun',
  title: `Dusun ${d.nama}`,
  hint: `${(d.l + d.p).toLocaleString('id-ID')} jiwa · ${d.rw} RW, ${d.rt} RT · Kepala wilayah: ${d.kepalaWilayah}`,
  target: '#data',
  dusun: d.id,
  tab: 'penduduk',
  keywords: `dusun ${d.nama} ${d.kepalaWilayah} kepala wilayah rw rt`.toLowerCase()
}));

const ALL_ITEMS = [...DUSUN_ITEMS, ...BASE_ITEMS];

function createDialog() {
  const dialog = document.createElement('dialog');
  dialog.id = 'search-dialog';
  dialog.className = 'cmd-dialog';
  dialog.setAttribute('aria-label', 'Pencarian cepat Desa Kertarahayu');
  dialog.innerHTML = `
    <div class="cmd-head">
      <svg class="cmd-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>
      </svg>
      <label class="sr-only" for="cmd-input">Cari informasi desa</label>
      <input id="cmd-input" class="cmd-input" type="search" placeholder="Cari dusun, data penduduk, misi, BPBD..." autocomplete="off">
      <button type="button" class="cmd-close" data-cmd-close aria-label="Tutup pencarian">Esc</button>
    </div>
    <div class="cmd-list" id="cmd-list" role="listbox" aria-label="Hasil pencarian"></div>
    <div class="cmd-foot">
      <span>Gunakan panah atas/bawah dan Enter untuk memilih</span>
    </div>`;
  document.body.appendChild(dialog);
  return dialog;
}

export function initSearch() {
  const openers = [...document.querySelectorAll('[data-search-open]')];
  if (!openers.length) return;

  const dialog = createDialog();
  if (typeof dialog.showModal !== 'function') {
    openers.forEach(btn => btn.setAttribute('hidden', ''));
    return;
  }

  const input = dialog.querySelector('#cmd-input');
  const list = dialog.querySelector('#cmd-list');
  let filtered = ALL_ITEMS;
  let activeIndex = 0;

  const render = query => {
    const q = query.trim().toLowerCase();
    filtered = q
      ? ALL_ITEMS.filter(item =>
          (item.title + ' ' + item.hint + ' ' + item.keywords + ' ' + item.group).toLowerCase().includes(q))
      : ALL_ITEMS;
    activeIndex = 0;

    if (!filtered.length) {
      list.innerHTML = `<p class="cmd-empty">Tidak ditemukan hasil untuk “${query.replace(/[<>&"]/g, '')}”. Coba kata kunci seperti <strong>dusun</strong>, <strong>penduduk</strong>, <strong>misi</strong>, <strong>embung</strong>, atau <strong>BPBD</strong>.</p>`;
      return;
    }

    const groups = new Map();
    filtered.forEach((item, idx) => {
      if (!groups.has(item.group)) groups.set(item.group, []);
      groups.get(item.group).push({ item, idx });
    });

    list.innerHTML = [...groups.entries()].map(([group, entries]) => `
      <div class="cmd-group">
        <p class="cmd-group-title">${group}</p>
        ${entries.map(({ item, idx }) => `
          <button type="button" class="cmd-item${idx === 0 ? ' is-active' : ''}" role="option" aria-selected="${idx === 0}" data-cmd-idx="${idx}">
            <span class="cmd-item-title">${item.title}</span>
            <span class="cmd-item-hint">${item.hint}</span>
          </button>`).join('')}
      </div>`).join('');
  };

  const setActive = next => {
    if (!filtered.length) return;
    activeIndex = (next + filtered.length) % filtered.length;
    list.querySelectorAll('.cmd-item').forEach(el => {
      const match = Number(el.dataset.cmdIdx) === activeIndex;
      el.classList.toggle('is-active', match);
      el.setAttribute('aria-selected', String(match));
      if (match) el.scrollIntoView({ block: 'nearest' });
    });
  };

  const selectItem = index => {
    const item = filtered[index];
    if (!item) return;
    dialog.close();
    if (item.dusun || item.tab) {
      window.dispatchEvent(new CustomEvent('desa:navigate', { detail: { dusun: item.dusun, tab: item.tab } }));
    }
    const target = document.querySelector(item.target);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const open = () => {
    if (dialog.open) return;
    input.value = '';
    render('');
    dialog.showModal();
    input.focus();
    motion()?.animate(dialog, { opacity: [0, 1], y: [-10, 0] }, { type: 'spring', duration: 0.35, bounce: 0 });
  };

  openers.forEach(btn => btn.addEventListener('click', open));
  dialog.querySelector('[data-cmd-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(activeIndex + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive(activeIndex - 1); }
    else if (event.key === 'Enter' && filtered.length) { event.preventDefault(); selectItem(activeIndex); }
  });

  list.addEventListener('click', event => {
    const btn = event.target.closest('[data-cmd-idx]');
    if (btn) selectItem(Number(btn.dataset.cmdIdx));
  });
  list.addEventListener('pointermove', event => {
    const btn = event.target.closest('[data-cmd-idx]');
    if (btn && Number(btn.dataset.cmdIdx) !== activeIndex) setActive(Number(btn.dataset.cmdIdx));
  });

  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  });
}

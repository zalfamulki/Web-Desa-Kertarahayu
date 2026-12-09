/* Data Desa Kertarahayu, Semester I 2026. Semua angka disalin dari Buku Profil Desa. */

export const dusun = [
  {
    id: 'anggalasan', nama: 'Anggalasan', kepalaWilayah: 'Ayi Nugraha',
    luasM2: 1433225, rw: 2, rt: 4,
    l: 391, p: 380, ktpL: 304, ktpP: 279, kkL: 212, kkP: 47,
    janL: 389, janP: 387,
    anak: 176, tua: 35, produktif: 560,
    datangL: 1, datangP: 1, pindahL: 5, pindahP: 8
  },
  {
    id: 'jayamukti', nama: 'Jayamukti', kepalaWilayah: 'Yamin',
    luasM2: 1343789, rw: 2, rt: 4,
    l: 350, p: 325, ktpL: 261, ktpP: 258, kkL: 177, kkP: 58,
    janL: 345, janP: 321,
    anak: 147, tua: 51, produktif: 477,
    datangL: 3, datangP: 1, pindahL: 3, pindahP: 2
  },
  {
    id: 'cicariu', nama: 'Cicariu', kepalaWilayah: 'Misbahudin',
    luasM2: 1538507, rw: 2, rt: 4,
    l: 519, p: 453, ktpL: 382, ktpP: 351, kkL: 269, kkP: 43,
    janL: 517, janP: 448,
    anak: 225, tua: 47, produktif: 700,
    datangL: 0, datangP: 0, pindahL: 2, pindahP: 1
  },
  {
    id: 'cicongkok', nama: 'Cicongkok', kepalaWilayah: 'Jaelani',
    luasM2: 1964530, rw: 2, rt: 7,
    l: 644, p: 601, ktpL: 489, ktpP: 463, kkL: 345, kkP: 66,
    janL: 653, janP: 607,
    anak: 277, tua: 73, produktif: 895,
    datangL: 1, datangP: 0, pindahL: 4, pindahP: 6
  }
];

const sum = (list, key) => list.reduce((total, item) => total + item[key], 0);

/** Ringkasan satu dusun, atau seluruh desa bila id = 'all'. */
export function summarize(id) {
  const rows = id === 'all' ? dusun : dusun.filter(d => d.id === id);
  const get = key => sum(rows, key);
  const l = get('l'), p = get('p'), kkL = get('kkL'), kkP = get('kkP');
  const anak = get('anak'), tua = get('tua'), produktif = get('produktif');
  const jan = get('janL') + get('janP');
  return {
    nama: id === 'all' ? 'Seluruh desa' : rows[0].nama,
    kepalaWilayah: id === 'all' ? null : rows[0].kepalaWilayah,
    luasM2: get('luasM2'), rw: get('rw'), rt: get('rt'),
    l, p, jml: l + p,
    ktp: get('ktpL') + get('ktpP'),
    kkL, kkP, kk: kkL + kkP,
    jan, selisih: l + p - jan,
    anak, tua, produktif,
    datang: get('datangL') + get('datangP'),
    pindah: get('pindahL') + get('pindahP'),
    rasioJK: (l / p) * 100,
    rasioTanggungan: ((anak + tua) / produktif) * 100,
    anggotaPerKK: (l + p) / (kkL + kkP)
  };
}

/* Kelompok umur, seluruh desa. [label, laki-laki, perempuan] */
export const umur = [
  ['0–5', 124, 132], ['6–12', 216, 168], ['13–15', 109, 76], ['16–18', 77, 86],
  ['19–24', 217, 216], ['25–29', 162, 155], ['30–34', 183, 132], ['35–39', 122, 111],
  ['40–44', 122, 146], ['45–49', 108, 112], ['50–54', 144, 125], ['55–59', 118, 99],
  ['60–64', 102, 74], ['65–69', 31, 41], ['70–74', 23, 33], ['75+', 46, 53]
];

/* Tabel 3.6, penduduk menurut pekerjaan. [label, jumlah] */
export const pekerjaan = [
  ['Mengurus rumah tangga', 1065], ['Lainnya', 882], ['Buruh harian lepas', 666],
  ['Belum/tidak bekerja', 547], ['Wiraswasta', 196], ['Petani/pekebun', 187],
  ['Karyawan swasta', 94], ['Pedagang', 18], ['Aparatur sipil negara', 6], ['Buruh tani/perkebunan', 2]
];

/* Tabel 3.5, penduduk menurut pendidikan terakhir. [label, jumlah] */
export const pendidikan = [
  ['Tamat SD/sederajat', 1703], ['Tamat SLTP/sederajat', 656], ['Tidak/belum sekolah', 469],
  ['Tamat SLTA/sederajat', 408], ['Belum tamat SD/sederajat', 368], ['Diploma IV/Strata I', 50],
  ['Akademi/Diploma III', 6], ['Strata II', 2], ['Diploma II', 1], ['Strata III', 0]
];

/* Kepala keluarga menurut pekerjaan, total 1.217. [label, jumlah] */
export const pekerjaanKK = [
  ['Buruh harian lepas', 556], ['Petani/pekebun', 184], ['Wiraswasta', 182],
  ['Mengurus rumah tangga', 169], ['Karyawan swasta', 63], ['Lainnya', 28],
  ['Pedagang', 14], ['Belum/tidak bekerja', 13], ['Aparatur sipil negara', 6], ['Buruh tani/perkebunan', 2]
];

export const statusKK = [
  ['Kawin', 946], ['Cerai mati', 193], ['Cerai hidup', 63], ['Belum kawin', 14]
];

export const usiaSekolah = [
  ['SD/sederajat (6–12 tahun)', 384], ['SLTP/sederajat (13–15 tahun)', 185],
  ['SLTA/sederajat (16–18 tahun)', 163], ['Usia perguruan tinggi (19–24 tahun)', 433]
];

export const ternak = [
  ['Ayam', 2525], ['Domba', 886], ['Sapi', 151], ['Burung', 157], ['Kambing', 45], ['Bebek', 18], ['Kerbau', 4]
];

export const rumah = [
  ['Rumah permanen', 473], ['Rumah semi permanen', 359], ['Rumah panggung', 132]
];

export const sarana = {
  Pendidikan: [
    ['Madrasah Diniyah', 9], ['PAUD', 3], ['Sekolah Dasar', 2], ['Raudhatul Athfal (RA)', 1],
    ['SLTP', 1], ['SLTA', 1], ['Taman Kanak-kanak', 0], ['TK Al-Qur’an', 0], ['Ibtidaiyyah', 0]
  ],
  Peribadatan: [['Masjid', 7], ['Mushola', 25], ['Langgar', 4]],
  Olahraga: [['Lapangan bola voli', 6], ['Lapangan tenis meja', 3], ['Lapangan sepak bola', 1], ['Lapangan badminton', 0]],
  'Inventaris kantor desa': [['Kursi', 113], ['Meja kerja', 17], ['Lemari', 5], ['Meja tamu (set)', 2], ['Ruang rapat', 1]]
};

/* Peruntukan lahan dalam m². */
export const lahan = [
  ['Perkebunan', 2458384], ['Persawahan', 1229192], ['Hunian penduduk', 798974], ['Kolam', 614596],
  ['Pekarangan', 307298], ['Pangonan (penggembalaan)', 307298], ['Kuburan', 307298], ['Lain-lain', 307298],
  ['Perkantoran', 122919]
];

export const luasWilayahM2 = 6280050;
export const mataAir = 8;

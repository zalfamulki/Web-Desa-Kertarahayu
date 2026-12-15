# Sistem Informasi Desa Kertarahayu

Situs informasi Desa Kertarahayu, Kecamatan Jatiwaras, Kabupaten Tasikmalaya. Dibangun dengan HTML, CSS, dan JavaScript tanpa framework.

## Menjalankan dan membangun situs

Setelah mengubah berkas di `partials/` atau `index.template.html`, gabungkan ulang `index.html` dengan:

    node build.js

Untuk meninjau situs secara lokal:

    node serve.js

Lalu buka http://localhost:8000. Karena `index.html` sudah berisi seluruh bagian halaman secara utuh, situs siap langsung dipublikasikan ke hosting statis seperti GitHub Pages atau Vercel.

## Struktur

- `index.html` memuat seluruh bagian halaman dari `partials/`: header, hero, profil, pemerintahan, dasbor data, potensi, peta mitigasi bencana, kontak, dan footer dalam satu halaman agar perpindahan menu berlangsung mulus.
- `js/data.js` adalah satu-satunya sumber angka. Ubah data di sini dan seluruh dasbor, tabel dusun, dan grafik lahan ikut berubah.
- `js/dashboard.js` membangun dasbor interaktif (kartu pemilih dusun dengan penanda meluncur, ringkasan angka animasi, tab dengan garis indikator, cincin komposisi, dan piramida penduduk interaktif). `js/charts.js` berisi pembuat grafik berbasis HTML dan SVG.
- `js/motion.js` memuat pustaka Motion (mesin animasi pegas yang sama dengan Framer Motion untuk JavaScript biasa) untuk transisi panel, penanda meluncur, penghitung angka, animasi masuk saat digulir, dan garis kemajuan baca. Bila gagal dimuat atau pengguna mengaktifkan reduced motion, seluruh konten tetap tampil utuh tanpa animasi.
- `css/dashboard.css` menata dasbor dan grafik; `css/base.css`, `css/layout.css`, `css/components.css`, dan `css/responsive.css` menata struktur umum dan tampilan ponsel.
- `assets/peta-desa.webp`/`.jpg` adalah peta dasar wilayah Desa Kertarahayu, `assets/struktur-organisasi.webp`/`.jpg` adalah bagan struktur organisasi (Gambar 1.1), dan `assets/logo.webp`/`.png` adalah lambang desa transparan.

## Memasang peta mitigasi bencana

Wadah peta disiapkan di `partials/mitigation.html` di dalam elemen `#map-slot` (`.map-slot`), tepat sebelum bagian Kantor Desa. Rekan tim cukup mengganti elemen `.map-empty` dengan tag `<img>` peta mitigasi; kontrol perbesaran (`−`, `+`, `Reset`, `Layar penuh`, dan klik ganda) akan aktif otomatis. Wadah sudah responsif dengan rasio 16:9 (tinggi minimal 520px di desktop) dan 4:3 di ponsel.

## Arah desain

- Layar pembuka (splash) berisi lambang, nama desa, motto, dan bilah muat. Tampil sekali per sesi browser, memudar setelah halaman siap, dan punya penutup pengaman CSS bila skrip gagal.
- Layout ponsel: semua kolom grid memakai `minmax(0, 1fr)` dan anak grid diberi `min-width: 0` agar tab, tabel, dan grafik tidak melebarkan halaman melewati layar. `text-size-adjust` dikunci agar ukuran teks tidak berubah di iOS/Android.

- Tanpa foto stok. Identitas visual berasal dari lambang desa: hijau tua sebagai warna utama, biru (kubah) dan merah (atap) sebagai penanda data laki-laki dan perempuan.
- Pembuka halaman bertema terang dengan bilah ringkasan data desa dan lambang desa polos tanpa efek.
- Fraunces untuk judul agar terasa hangat dan resmi, DM Sans untuk teks dan angka agar jelas dibaca.
- Energi 2, ritme 2, gerak 2. Animasi memakai pegas melalui Motion dan menghormati preferensi reduced motion.

## Catatan data sumber

Angka mengikuti tabel resmi Bab III Buku Profil Desa Semester I 2026. Perbedaan di dalam dokumen sumber yang perlu diverifikasi pemerintah desa:

1. Rincian peruntukan lahan berjumlah 6.453.257 m², sedangkan luas wilayah 6.280.050 m².
2. Pendidikan: Bab II menulis tamat SD 2.071 jiwa, Tabel 3.5 menulis 1.703 jiwa. Situs memakai Tabel 3.5.
3. Pekerjaan: Bab II menulis belum/tidak bekerja 527 dan lainnya 876, Tabel 3.6 menulis 547 dan 882. Situs memakai Tabel 3.6.
4. Rata-rata anggota keluarga tertulis 2, padahal 3.663 jiwa dibagi 1.217 KK menghasilkan 3,0. Situs memakai hasil hitung.
5. Rasio ketergantungan 39,17% dinarasikan sebagai "115 orang tidak produktif per 100 produktif". Perhitungan dari tabel menghasilkan 39 per 100, dan situs memakai angka itu.
6. Tabel ketergantungan berlabel tahun 2025 dan jumlah lansia (206) tidak sama dengan jumlah umur 65 tahun ke atas pada data kelompok umur (227).
7. Pemekaran 2002 dikaitkan dengan "Peraturan Daerah Nomor 30 Tahun 2022", dan wafatnya penjabat sementara tertulis 8 Maret 2023 padahal masa jabatannya 2002. Kedua tanggal tidak dipakai di situs.
8. Jumlah kepala keluarga menurut status perkawinan berjumlah 1.216 dan menurut pendidikan 1.204, sedangkan total KK 1.217.

## Belum tersedia di sumber

Nomor telepon, surel, alamat jalan, dan jam pelayanan kantor tidak ada di dokumen profil, sehingga tidak ditampilkan.

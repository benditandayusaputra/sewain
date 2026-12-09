# Sewain · Panduan Desain

Acuan visual untuk implementasi. Animasi dan skeleton loading ada di `docs/MOTION.md`. Kalau ada yang tidak tertulis di sini, ikuti export HTML di `design/html/` (buka `design/html/index.html`). Token warna siap pakai ada di `design/tokens.css`.

## 1. Arah visual

Sewain terasa seperti **meja kasir toko rental**: tiket sewa, label gantung di barang, stempel petugas, dan nota. Bukan dashboard SaaS generik.

Lima aturan yang membuat desain ini tidak terlihat seperti template:

1. **Motif tiket.** Kartu penting (tiket sewa, form masuk, bar total) punya garis sobekan putus-putus dengan lubang setengah lingkaran di kedua sisi.
2. **Label gantung (tag).** Penanda aktif (menu sidebar, navigasi bawah, chip filter, pilihan) berbentuk label: sudut `3px 10px 10px 3px`, kadang dengan lubang tali kecil.
3. **Stempel miring.** Status singkat ("BUKA S.D. 21.00", "LUNAS", "PETUGAS & PEMILIK", "SIAP SEWA") ditulis mono huruf kapital, border 1.5 sampai 2px, diputar -5 sampai -10 derajat.
4. **Angka pakai mono.** Semua jam, tanggal, kode unit (CAM-02), nomor tiket (SW-1207), dan rupiah di nota memakai Geist Mono. Teks biasa memakai Plus Jakarta Sans.
5. **Oranye itu mahal.** Oranye hanya untuk aksi utama dan penanda "hari ini". Status telat atau belum kembali selalu **merah**, jangan oranye.

## 2. Tema

- Satu aplikasi, dua tema. Default **ikut sistem** (`prefers-color-scheme`), dengan pilihan Sistem / Terang / Gelap. Pilihan disimpan di `localStorage` dan diterapkan lewat `<html data-theme>` sebelum render pertama supaya tidak berkedip.
- Semua warna lewat CSS variable di `design/tokens.css`. Jangan menulis hex langsung di komponen.
- Di tema gelap, oranye tombol jadi `#FF8A3D` dengan teks gelap `#1F0E03` (bukan putih).

## 3. Warna (ringkas)

| Peran | Terang | Gelap | Dipakai untuk |
|---|---|---|---|
| `--bg` | #F6F5F2 | #0E0F11 | latar halaman |
| `--sf` | #FFFFFF | #17191C | kartu, tiket, field |
| `--board` | #ECE7DC | #16181B | sidebar desktop, panel brand |
| `--tx` / `--mu` | #1B1A18 / #5E5B55 | #EDECE9 / #A3A5A8 | teks utama / sekunder |
| `--pri` | #EA580C | #FF8A3D | ikon aktif, garis "hari ini", progres |
| `--pri-btn` | #C2410C | #FF8A3D | latar tombol utama |
| `--late` / `--late-ink` | #B91C1C / #A11B1B | #F97066 / #FCA19B | telat, belum kembali, error |
| `--rent` | #3A3833 | #B8BABD | bar kalender "di luar" |
| `--book` | #8C8980 | #6B6E73 | bar "dipesan" (garis putus) |
| `--hatch` | arsir | arsir | unit tertahan karena paket |
| `--ok` | #15803D | #4ADE80 | lengkap, lunas, kata sandi kuat |

Kontras: teks `--mu` di `--bg` dan putih di `--pri-btn` sudah lolos WCAG AA. Jangan pakai `--pri` (#EA580C) sebagai warna teks di latar terang, pakai `--pri-ink`.

## 4. Tipografi

Font: **Plus Jakarta Sans** (400 sampai 800) dan **Geist Mono** (400 sampai 600), keduanya lisensi OFL. Lebih baik di-self-host (`@fontsource`) daripada Google Fonts supaya cepat dan tetap tampil saat juri offline.

| Gaya | Ukuran / berat | Contoh |
|---|---|---|
| Judul layar HP | 26 sampai 28 / 800, tracking -0.025em | "Masuk ke meja sewa" |
| Kalimat pembuka desktop | 32 sampai 42 / 800, tracking -0.03em | "3 barang kembali hari ini, 1 belum datang." |
| Judul kartu | 15 sampai 18 / 700 | "Sony A6400 #2 · Dimas" |
| Isi | 14 sampai 15 / 500 | |
| Label field | 13 / 600 | |
| Keterangan | 12 / 500, `--mu` | |
| Label seksi (mono) | 11 / 500, kapital, tracking 0.08em | "BELUM KEMBALI", "KEMBALI NANTI" |
| Angka (mono) | sesuai konteks | 16.45, SW-1207, Rp 105.000 |

Format angka: jam `16.45` (titik), rupiah `Rp 105.000`, tanggal `Rab, 9 Des`. Pakai `Intl.NumberFormat('id-ID')`.

## 5. Bentuk dan jarak

- Sudut: 3 (stempel, kode unit), 6 (tombol kecil, bar kalender), 8 (tombol, field), 10 (kartu, tiket), 12 (panel ilustrasi).
- Skala jarak: 4, 6, 8, 10, 12, 14, 16, 18, 24, 32, 48.
- Padding layar HP: 16 atas, 20 samping. Desktop: 40 atas, 48 samping.
- Target sentuh minimal 44×44. Tinggi field 46 sampai 48, tombol utama 52.
- Bayangan hampir tidak dipakai. Pemisahan lewat border 1px `--ln` dan perubahan latar.

## 6. Komponen

**Tombol**
- Utama: latar `--pri-btn`, teks `--on-pri`, tinggi 52, radius 8, berat 700. Satu tombol utama per layar.
- Sekunder: border 1px `--ln-2`, latar transparan, teks `--tx`.
- Teks/tautan: `--link`, berat 600 sampai 700, tanpa garis bawah (garis bawah saat hover dan fokus).

**Field**
- Label di atas (bukan placeholder sebagai label). Border 1.5px `--ln-2`, latar `--sf`.
- Error: border `--err`, pesan di bawah dengan ikon lingkaran seru, warna `--err-ink`, terhubung lewat `aria-describedby`, field diberi `aria-invalid="true"`.
- Validasi saat blur dan saat submit, bukan setiap ketikan. Pesan menyebut cara memperbaiki ("Awali dengan 08 atau +62, minimal 10 angka").

**Chip / tag**: tinggi 36, radius label `3px 10px 10px 3px`. Aktif: latar `--chip-on`. Pakai `aria-pressed` (toggle) atau radio group.

**Tiket sewa (kartu)**: kartu `--sf` radius 10 dengan garis sobekan dan dua lubang di tepi. Bagian atas berisi barang dan penyewa, bagian bawah berisi aksi. Tiket telat: border `--late-line`, teks telat `--late-ink`, tidak ada oranye.

**Stempel**: mono 9 sampai 12, kapital, border 1.5 sampai 2px warna `--stamp` (atau `--ok` untuk LUNAS), radius 3 sampai 4, rotate -5 sampai -10 derajat.

**Navigasi bawah HP**: 4 menu (Hari ini, Jadwal, Barang, Modal). Tepi atasnya berupa sobekan tiket. Menu aktif ditandai label gantung `--nav-tag` yang "naik" ke atas garis. Tidak ada tombol + di tengah: tiket baru dibuat dari katalog Barang.

**Sidebar desktop**: latar `--board`, tepi kanan berperforasi. Grup: MEJA (Meja sewa, Tiket sewa, Kalender), RAK (Barang & komponen dengan submenu kategori, Servis & perawatan), UANG & ORANG (Balik modal, Denda & jaminan, Pelanggan). Item aktif berupa label putih yang menempel di tali vertikal. Submenu dihubungkan tali putus-putus. Di bawah: pemilih toko, lalu pilihan tema. Logo hanya app icon + "sewain", tanpa nama toko di sebelahnya. Bisa diciutkan.

**Kalender rak (desktop)**: baris = unit (dikelompokkan per kategori), kolom = hari (10 hari). Kolom hari ini disorot `--today` dengan garis `--pri`. Bar: di luar (solid `--rent`), dipesan (garis putus `--book`), belum kembali (solid `--late`), tertahan paket (`--hatch`). Label bar tidak boleh terpotong: beri `min-width` dan elipsis dengan tooltip.

**Kartu katalog HP**: grid 2 kolom, foto 3 slide (scroll-snap) dengan titik indikator, kode unit mono, tarif per hari. Kartu terpilih diberi border `--pri` dan label centang. Barang yang tidak tersedia di tanggal terpilih pindah ke baris horizontal "Tidak bisa di tanggal itu" beserta alasannya.

**Terima barang**: foto kondisi keluar dan kembali berdampingan, dengan sudut jendela bidik. Checklist kelengkapan per komponen (5/6). Nota mono dengan tepi bawah bergerigi, cap LUNAS hijau. Tombol utama menyebut angkanya: "Selesai, tagih 105.000".

## 7. Ikon dan ilustrasi

- Ikon: **Lucide** (lisensi ISC), stroke 1.8, ukuran 16 sampai 20. Ikon tidak boleh menjadi satu-satunya pembawa makna (selalu ada teks atau `aria-label`).
- Foto contoh: daftar dan aturannya di `design/foto-manifest.json`. Gaya foto senada: hangat, terang, produk jelas, tanpa wajah orang. Foto katalog dipotong 4:5.
- Ilustrasi: `design/illustrations/` (buatan sendiri, bebas dipakai). `serah-terima-*.svg` untuk halaman Masuk, `pasang-label-*.svg` untuk Daftar. Masing-masing ada versi terang dan gelap. Di HP, Masuk memakai potongan `viewBox="14 101 452 229"` dan Daftar memakai potongan kecil `viewBox="230 30 240 300"`.
- Logo: `logo/`. Pakai app icon (kotak oranye, label putih, panah putar). Wordmark ditulis "sewain" huruf kecil, Plus Jakarta Sans 800, tracking -0.03em, di samping ikon.

## 8. Tata letak responsif

| Lebar | Tata letak |
|---|---|
| < 768 | HP: satu kolom, navigasi bawah, katalog 2 kolom |
| 768 sampai 1023 | Tablet: navigasi bawah tetap, konten maksimal 720 di tengah, katalog 3 kolom |
| ≥ 1024 | Desktop: sidebar 260 (ciut 72), konten utama + panel kanan "Tiket hari ini" 290 |
| Masuk/Daftar ≥ 1024 | Dua kolom: panel brand dan ilustrasi di kiri, form maksimal 420 di kanan |

## 9. Aksesibilitas (wajib, juga syarat lomba)

- Semua bisa dipakai dengan keyboard. Urutan tab logis. Ada tautan "Lewati ke konten".
- Fokus selalu terlihat: `outline: 2px solid var(--pri); outline-offset: 2px` lewat `:focus-visible`.
- Satu `h1` per layar. Pakai landmark (`header`, `nav`, `main`).
- Perubahan status (tiket tersimpan, denda terhitung) diumumkan lewat `aria-live="polite"`.
- Hormati `prefers-reduced-motion`: animasi slider dan transisi dimatikan.
- Kalender: setiap bar adalah tombol dengan label lengkap ("CAM-02 Sony A6400 #2, disewa Bayu, 11 sampai 13 Des").

## 10. Gaya bahasa

- Bahasa Indonesia santai dan jelas, menyapa dengan "kamu". Kata kerja di tombol ("Terima barang", "Serahkan", "Buat tiket").
- Kalimat pembuka menjawab "ada apa hari ini" dalam satu kalimat.
- Jangan pakai tanda pisah panjang (em dash). Pakai koma, titik dua, atau kurung.
- Pesan error menyebut cara memperbaiki, bukan sekadar "tidak valid".

## 11. Peta layar

| Layar | Export |
|---|---|
| HP Masuk | `design/html/01-hp-masuk-{terang,gelap}.html` |
| HP Daftar toko (langkah 1 dari 2) | `02-hp-daftar-*` |
| HP Hari ini | `03-hp-hari-ini-*` |
| HP Barang (pilih untuk tiket) | `04-hp-barang-*` |
| HP Terima barang | `05-hp-terima-barang-*` |
| Desktop Masuk | `06-desktop-masuk-*` |
| Desktop Daftar | `07-desktop-daftar-*` |
| Desktop Meja sewa | `08-desktop-meja-sewa-*` |

Layar yang belum didesain (Daftar langkah 2, Buat tiket, Serahkan, Jadwal, Modal, Detail barang, Pelanggan, Denda & jaminan, Servis) dibuat dengan komponen dan aturan di atas. Jangan menambah gaya baru.

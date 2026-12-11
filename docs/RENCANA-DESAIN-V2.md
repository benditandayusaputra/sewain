# Sewain · Rencana Desain v2

Dibuat 12 Des 2026. Tujuan: menaikkan mutu visual tanpa kehilangan identitas "meja kasir toko rental" (tiket, label gantung, stempel, angka mono). Task-nya ada di `docs/TASKS.md` bagian M7.

## 1. Masalah di v1

- Ukuran huruf ditulis manual di tiap komponen (`text-[13px]` 65 kali, `text-[11px]` 25 kali, `text-[28px]` 14 kali, campuran dengan `text-sm`/`text-xs`). Hasilnya ritme tipografi tidak konsisten antar layar dan antar perangkat.
- Tinggi baris ikut `body` (1.5) sehingga label dan judul kartu terlalu renggang dibanding desain.
- Hanya dua tema (terang, gelap) dengan satu palet.
- Katalog hanya foto, belum ada cara melihat bentuk barang dari semua sisi.

## 2. Arah "bukan AI slop"

Yang dihindari: gradien ungu, kartu kaca di mana-mana, emoji sebagai ikon, judul hero generik, bayangan tebal, font Inter default, dan angka yang tidak sejajar.

Yang dipertahankan dan dipertegas:
1. Motif tiket, label gantung, dan stempel tetap jadi penanda utama.
2. Hierarki dari tipografi, bukan dari warna atau bayangan.
3. Semua angka (jam, rupiah, kode unit, nomor tiket) mono dengan `tabular-nums`, sejajar kanan di tabel.
4. Satu aksen per tema dipakai hemat. Telat dan error tetap merah di semua tema.

## 3. Tipografi

- **Sans:** Instrument Sans Variable (OFL). Jelas di ukuran kecil, karakter `a`, `g`, `t` khas, punya sumbu lebar untuk judul padat.
- **Display:** Bricolage Grotesque Variable (OFL) untuk judul layar dan kalimat pembuka. Sumbu optical size membuat judul besar terasa seperti papan toko, bukan template.
- **Mono:** Geist Mono (OFL) tetap untuk angka, dengan `tabular-nums` dan `slashed-zero`.
- Tema Kaca memakai font sistem Apple (`-apple-system`, SF Pro) bila tersedia, jatuh ke Instrument Sans di perangkat lain. Font Apple tidak dibundel (lisensinya tidak mengizinkan).
- Skala tipe sebagai token Tailwind (`text-display`, `text-h1`, `text-h2`, `text-judul`, `text-isi`, `text-kecil`, `text-label`, `text-ket`, `text-seksi`, `text-mikro`), masing-masing dengan tinggi baris, tracking, dan berat. Judul memakai `clamp()` supaya mulus dari 360 sampai 1440.
- `text-wrap: balance` untuk judul, `pretty` untuk paragraf.
- Semua `text-[Npx]` manual diganti token. Tidak ada ukuran huruf di luar skala.

## 4. Tema

Dua sumbu yang bisa dipilih terpisah:
- **Mode:** Sistem / Terang / Gelap (seperti sekarang).
- **Gaya:** Meja (bawaan), Studio, Kaca, Kontras.

| Gaya | Rasa | Aksen |
|---|---|---|
| Meja | kertas hangat, papan gabus, tinta | oranye |
| Studio | abu grafit dingin seperti studio foto, garis tipis | kuning sinyal untuk aksi, teks gelap |
| Kaca | material kaca cair ala macOS 26: panel navigasi melayang, tembus pandang, tepi membiaskan latar, kilau di tepi | oranye (warna aksen macOS) |
| Kontras | kontras tinggi (AAA untuk teks utama), garis tebal, tanpa transparansi | oranye tua / kuning |

- Disimpan di `localStorage` (`sewain:tema`, `sewain:gaya`) dan dipasang sebelum render pertama (`<html data-theme data-gaya>`).
- Uji otomatis (Vitest) menghitung rasio kontras pasangan warna penting di semua gaya dan mode: teks ≥ 4.5, teks besar dan ikon ≥ 3.

### Kaca (liquid glass)

Mengikuti cara Apple memakai kaca di macOS 26 Tahoe dan iOS 26:
- Kaca hanya untuk lapisan navigasi dan kontrol: sidebar, navigasi bawah, header, menu, sheet, toast, tombol. Konten (tiket, tabel, kalender) tetap permukaan padat agar mudah dibaca.
- Sidebar dan navigasi bawah melayang dengan jarak dari tepi layar, sudut besar yang konsentris dengan isinya, navigasi bawah HP berbentuk kapsul.
- Material: `backdrop-filter` blur + saturasi, filter SVG `feDisplacementMap` untuk efek lensa di tepi (Chromium), sorot spekular lewat `inset` shadow dan gradien tepi, tint mengikuti latar.
- Latar berupa wallpaper gradien lembut buatan sendiri (bukan wallpaper Apple) agar kaca punya sesuatu untuk dibiaskan.
- `prefers-reduced-transparency: reduce` dan browser tanpa `backdrop-filter` jatuh ke permukaan padat.

## 5. Katalog 3D

- three.js (MIT), dimuat dinamis hanya saat tampilan 3D dibuka, jadi bundel awal tidak bertambah.
- Model dibangun prosedural (kode, bukan file unduhan) supaya bentuknya cocok dengan barang di rak, ringan, konsisten gayanya, dan bebas masalah lisensi. Poly Haven (CC0) sudah dicek: hanya ada kamera film antik dan kamera video antik, tidak cocok untuk rak toko rental mirrorless. Tanpa merek atau logo.
- Model: kamera mirrorless dengan grip, kamera mirrorless retro dengan dial, lensa prime, gimbal saku, mic nirkabel (pemancar + penerima), tripod, baterai, charger, kartu memori, tali, tutup lensa. Paket menampilkan beberapa model sekaligus.
- Pencahayaan studio dari `RoomEnvironment` (tanpa HDRI unduhan), material PBR (plastik doff, karet grip, logam, kaca lensa dengan clearcoat).
- Di katalog Barang: sakelar "Foto | 3D". Mode 3D membuka ruang pamer: satu penampil besar dan daftar unit. Satu konteks WebGL saja.
- Di detail barang: tab 3D dengan daftar komponen yang bisa dipilih untuk dilihat satu per satu.
- Aksesibilitas: kanvas `role="img"` dengan label, kontrol putar lewat tombol dan panah keyboard, tanpa putar otomatis saat reduced motion, jatuh ke foto bila WebGL tidak ada.

## 6. Komponen dan halaman

- Tombol, field, chip, stempel, kartu tiket, sheet, toast, menu, sidebar, navigasi bawah memakai token tipe dan token material baru.
- Semua halaman (auth, hari ini, barang, tiket, terima, serahkan, jadwal, kalender, rak, modal, denda, pelanggan, servis, cari, pengaturan, tentang) disapu: token tipe, jarak, perataan angka, dan tampilan di empat gaya.
- Pemilih gaya di Pengaturan (dengan pratinjau kecil) dan di menu akun/sidebar.

## 7. Selesai artinya

`pnpm check`, `pnpm test`, `pnpm build`, dan `pnpm test:e2e` lulus, uji kontras lulus di semua gaya, tidak ada `text-[Npx]` tersisa, dan tiap halaman dicek di 390 dan 1440 untuk keempat gaya.

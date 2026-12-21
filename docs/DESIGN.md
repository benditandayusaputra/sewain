# Sewain · Panduan Desain

Acuan visual untuk implementasi (v2, 12 Des 2026). Animasi dan skeleton loading ada di `docs/MOTION.md`. Token ada di `design/tokens.css`. Export HTML di `design/html/` adalah acuan struktur dan tata letak v1; warna, huruf, dan gaya mengikuti dokumen ini. Alasan perubahan v2 ada di `docs/RENCANA-DESAIN-V2.md`.

## 1. Arah visual

Sewain terasa seperti **meja kasir toko rental**: tiket sewa, label gantung di barang, stempel petugas, dan nota. Bukan dashboard SaaS generik.

Lima aturan yang membuat desain ini tidak terlihat seperti template:

1. **Motif tiket.** Kartu penting (tiket sewa, form masuk, bar total) punya garis sobekan putus-putus dengan lubang setengah lingkaran di kedua sisi.
2. **Label gantung (tag).** Penanda aktif (menu sidebar, navigasi bawah, chip filter, pilihan) berbentuk label: sudut `3px 10px 10px 3px`, kadang dengan lubang tali kecil.
3. **Stempel miring.** Status singkat ("BUKA S.D. 21.00", "LUNAS", "PETUGAS & PEMILIK", "SIAP SEWA") ditulis mono huruf kapital, border 1.5 sampai 2px, diputar -5 sampai -10 derajat.
4. **Angka pakai mono.** Semua jam, tanggal, kode unit (CAM-02), nomor tiket (SW-1207), dan rupiah di nota memakai Geist Mono. Teks biasa memakai Instrument Sans, judul memakai font display gaya aktif.
5. **Oranye itu mahal.** Oranye hanya untuk aksi utama dan penanda "hari ini". Status telat atau belum kembali selalu **merah**, jangan oranye.

## 2. Tema

Dua sumbu yang dipilih terpisah:

- **Mode:** Sistem (bawaan) / Terang / Gelap, lewat `<html data-theme>`. Tanpa atribut berarti ikut OS.
- **Gaya:** Meja (bawaan) / Studio / Kaca / Kontras, lewat `<html data-gaya>`.

Keduanya disimpan di `localStorage` (`sewain:tema`, `sewain:gaya`) dan dipasang oleh skrip inline di `app.html` sebelum render pertama. Setiap warna ditulis `light-dark(terang, gelap)` sehingga satu blok token per gaya cukup dan mode Sistem langsung mengikuti OS. Pratinjau mini di pemilih gaya memakai `data-gaya-mini` dengan token yang sama.

Kontras diuji otomatis (`src/lib/tema-kontras.test.ts`) untuk delapan kombinasi: teks utama ≥ 7:1, teks lain ≥ 4.5:1, ikon, garis fokus, dan border field ≥ 3:1. Gaya baru wajib lolos uji ini.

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

Font (semua OFL, self-host lewat Fontsource):

- **Instrument Sans** (sans, 400 sampai 700, sumbu lebar): teks UI.
- **Bricolage Grotesque** (display, optical size): judul layar dan kalimat pembuka di gaya Meja, serta wordmark "sewain" di semua gaya (`--font-merek`).
- **Geist Mono**: angka, jam, kode unit, nomor tiket, rupiah. `.font-mono` otomatis `tabular-nums` supaya angka sejajar.
- Gaya Studio memakai Instrument Sans lebar 82% untuk judul. Gaya Kaca memakai font sistem Apple (`-apple-system`, SF Pro) bila ada, selain itu Instrument Sans. SF Pro tidak dibundel.

Skala tipe adalah token Tailwind. Jangan menulis `text-[Npx]`.

| Token | Ukuran | Tinggi baris | Dipakai untuk |
|---|---|---|---|
| `text-display` | 32 sampai 44 (clamp) | 1.02 | kalimat brand di Masuk/Daftar |
| `text-h1` | 26 sampai 32 (clamp) | 1.08 | judul layar utama, kalimat pembuka Hari ini |
| `text-h2` | 20 sampai 24 (clamp) | 1.15 | judul layar turunan (dengan tombol kembali), nama barang di ruang pamer |
| `text-besar` | 20 | 1.2 | angka total di nota, judul sheet |
| `text-judul` | 17 | 1.3 | judul kartu, angka penting |
| `text-sedang` | 16 | 1.4 | tombol besar, judul baris tiket |
| `text-isi` | 15 | 1.5 | isi |
| `text-kecil` | 14 | 1.45 | isi rapat, menu |
| `text-label` | 13 | 1.35 | label field, chip, tombol sedang |
| `text-ket` | 12 | 1.4 | keterangan |
| `text-seksi` | 11 | 1.3 | label seksi mono kapital (`.label-seksi`) |
| `text-mikro` | 10 | 1.2 | stempel kecil, sumbu kalender |

Berat judul ikut gaya (`--berat-judul`: 800 di Meja, 700 di gaya lain). Huruf kapital mono memakai `tracking-caps` (0.08em). `h1` dan `h2` otomatis memakai font display dan `text-wrap: balance`; paragraf memakai `text-wrap: pretty`.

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
- Logo: `logo/`. Pakai app icon (kotak oranye, label putih, panah putar). Wordmark ditulis "sewain" huruf kecil, Bricolage Grotesque 800, tracking -0.03em, di samping ikon.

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

## 12. Gaya tampilan

| Gaya | Rasa | Aksen | Sudut |
|---|---|---|---|
| Meja | kertas hangat, papan, tinta | oranye | 3 sampai 12 |
| Studio | grafit dingin, garis tipis | kuning sinyal (tombol teks gelap) | 2 sampai 10, lebih tegas |
| Kaca | kaca cair ala macOS 26 Tahoe | oranye (warna aksen macOS) | 5 sampai 26, tombol kapsul |
| Kontras | teks AAA, garis tegas, tanpa transparansi | oranye tua / kuning | sama dengan Meja |

**Kaca.** Mengikuti cara Apple memakai Liquid Glass: kaca hanya untuk lapisan navigasi dan kontrol (sidebar, navigasi bawah, header, menu, sheet, toast, tombol sekunder, kontrol 3D), sedangkan konten tetap permukaan semi-padat supaya mudah dibaca. Sidebar dan panel brand melayang dengan jarak `--lekuk` dari tepi layar, navigasi bawah HP berbentuk kapsul melayang. Material: `.material-panel` dan `.material-pop` (blur + saturasi), `.kilau` (gradien sorot di tepi), dan filter lensa SVG `#lensa` (`feDisplacementMap`, hanya Chromium) yang membiaskan latar di tepi panel. Latar berupa wallpaper gradien lembut buatan sendiri (`--latar`). `prefers-reduced-transparency` dan browser tanpa `backdrop-filter` jatuh ke permukaan padat. Bentuk khas Sewain (label gantung, sobekan) diganti kapsul hanya di gaya ini, lewat varian Tailwind `kaca:`.

Komponen memakai kelas material yang sama di semua gaya; di Meja, Studio, dan Kontras kelas itu menghasilkan permukaan padat tanpa bayangan, jadi tidak ada markup ganda.

## 13. Halaman depan

Halaman `/` untuk calon pengguna dan juri. Urutan: rasa penasaran, masalah, alur menyewakan, dua arah, pembeda, ajakan. Yang sudah masuk tetap bisa membuka halaman ini; tombolnya berganti "Buka meja sewa" (toko) atau "Buka Sewaku" (penyewa). PWA dibuka langsung ke `/hari-ini`.

- **Hero** (selalu gelap lewat `scheme-dark`, token tetap sama): foto lensa, butiran film (SVG `feTurbulence`), stempel "Untuk toko rental kamera dan penyewanya", judul "Toko tahu. Penyewa juga." dengan baris kedua `--tx-2`. Di bawahnya dua pintu yang setara (grup "Coba tanpa daftar, pilih peranmu"): "Punya toko rental?" (masuk toko demo) dan "Mau sewa kamera?" (masuk sebagai Dimas), kartu netral dengan ikon berbingkai oranye, tanpa tombol oranye yang memihak satu sisi. Di kanan satu sewa dari dua sisi: tiket Dimas (SW-1207) berlabel "Meja Rana Kamera" dengan label gantung CAM-02 dan cip denda merah, lalu kabar "Sewaku · HP Dimas" yang memakai kalimat kartu telat di Sewaku. Tombol header "Coba demo" menuju grup pilihan peran.
- **01 Masalah**: tepi atas berlubang seperti bonggol tiket, catatan tempel berserakan + foto nota lama, lalu satu tiket rapi.
- **02 Cara menyewakan**: empat langkah (pilih unit dan tanggal, buat tiket, serahkan, terima dan tagih) dengan tali di tepi kiri dan mock layar yang memakai foto dan angka data contoh (Rp 300.000, Rp 105.000). Mock adalah `role="img"` dengan label lengkap.
- **03 Dua arah** (M9): empat kejadian dengan label PENYEWA dan TOKO, dua HP berdampingan (Sewaku Dimas dan meja Rana Kamera) dengan titik sinkron, tombol "Coba sebagai penyewa".
- **04 Pembeda**: bento kelengkapan (foto knolling), kalimat Hari ini, kalender rak mini, balik modal, katalog 3D (three.js dimuat saat kartu mendekati layar), paket, jaminan.
- **Pita kode** mono besar, lalu **ajakan akhir** dengan foto senja dan dua tombol (Daftarkan toko, Coba dengan data contoh).
- Tipe tambahan khusus halaman ini: `text-raksasa` (44 sampai 100, judul hero dan ajakan), `text-layar` (32 sampai 64, judul bagian), `text-pengantar` (17 sampai 21, paragraf pembuka).
- Foto latar dari Unsplash (lisensi Unsplash), tercatat di `design/foto-manifest.json` dan diproses `pnpm foto` ke `static/foto/landing/`.

## 14. Layar penyewa (M9)

Penyewa memakai bahasa visual yang sama dengan toko (tiket, label, stempel, angka mono), dengan menu yang lebih sedikit.

- **Navigasi**: navigasi bawah 3 menu (Sewaku, Cari barang, Kabar) di HP, menu header berbentuk label di desktop. Lencana angka untuk kabar baru memakai `--chip-on` (bukan oranye dan bukan merah).
- **Sewaku**: kalimat pembuka seperti Hari ini ("1 sewa lewat jam balik."), kartu pengingat (telat berbingkai merah dengan denda saat ini, tinggal 2 jam berbingkai tinta), sewa aktif sebagai kartu tiket, booking, riwayat.
- **Cari barang**: daftar toko, katalog dengan kartu yang sama seperti toko. Alasan "tidak tersedia" tidak pernah menyebut penyewa lain.
- **Ajukan booking**: ringkasan seperti nota bersobekan, jam ambil dan janji balik mono, jaminan sebagai chip label. Galat tingkat booking (bentrok) tampil di kotak peringatan yang mendapat fokus.
- **Detail sewa**: garis waktu (Booking diajukan, Diterima, Diambil, Kembali), komponen yang harus kembali, tagihan dengan denda berjalan, Tambah ke kalender, Chat toko.
- **Booking di sisi toko**: kartu dan bar kalender "diajukan" bergaris titik `--tx-2`, supaya tidak tertukar dengan dipesan (putus-putus `--book`) dan tidak memakai oranye.

## 15. Katalog 3D

- Model dibangun prosedural di `src/lib/tiga/model.ts` (three.js, MIT): kamera mirrorless, kamera retro berdial, lensa prime (panjang mengikuti panjang fokus), gimbal saku, mic nirkabel pemancar dan penerima, case, tripod mini, baterai, charger, kartu SD, strap, tas, tutup lensa, hood, kabel. Tanpa merek atau logo.
- Pemetaan barang dan komponen ke model ada di `src/lib/tiga/jenis.ts` (fungsi murni, diuji). Barang baru di luar kamera dan audio jatuh ke model umum.
- Setiap unit di tampilan "Bentuk" diberi label gantung oranye berisi kode unit, terikat tali, seperti label di rak toko.
- "Isi tas" menjajarkan semua komponen (jumlah ikut dihitung) di meja dengan tata letak knolling (`src/lib/tiga/tata.ts`). Chip komponen mengangkat benda yang dipilih.
- three.js dimuat dinamis hanya saat penampil tampil. Satu konteks WebGL per penampil, render hanya saat ada perubahan.
- Aksesibilitas: penampil bisa difokus dan diputar dengan panah, `+`/`-` untuk zoom, `0` untuk kembali; semua kontrol juga tombol biasa. Tanpa putar otomatis saat reduced motion. Tanpa WebGL, foto yang tampil.

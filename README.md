# Sewain: meja sewa untuk toko rental kamera

> AXIS 2026 | Frontend Development Competition | GALAKSI 2026

**Kategori:** A · Business & Enterprise Digitalization

**Tim:** [Nama Tim]

**Perguruan Tinggi:** [Nama Perguruan Tinggi]

**Status proyek:** Siap dinilai

![Meja sewa desktop dan Hari ini di HP](docs/tangkapan/sampul.png)

## 1. Ringkasan Proyek

Toko rental kamera kecil masih mencatat sewa di buku nota dan chat WhatsApp. Akibatnya barang kembali kurang komponen tanpa ketahuan, satu unit terpesan dobel, paket bundling bentrok dengan unit yang sedang keluar, KTP jaminan tercecer, dan pemilik tidak tahu unit mana yang sudah balik modal.

**Sewain** adalah meja sewa digital untuk petugas dan pemilik toko. Petugas melihat apa yang harus diurus hari ini, memilih unit dari katalog foto berdasarkan tanggal, menyerahkan barang dengan cek kelengkapan per komponen, lalu menerima barang kembali dengan foto kondisi berdampingan dan denda yang terhitung sendiri. Pemilik melihat jadwal semua unit di kalender rak dan balik modal per unit. Semua berjalan di browser tanpa server, jadi bisa langsung dipakai toko kecil.

## 2. Kategori Studi Kasus

**Kategori terpilih:** A. Business & Enterprise Digitalization.

| Syarat kategori | Di Sewain |
| --- | --- |
| Katalog produk | Barang per **unit** (bukan per model), lengkap dengan komponen, foto, tarif, harga beli, dan paket bundling |
| Transaksi | Tiket sewa: DP, pelunasan, denda telat, ganti komponen, kerusakan, nota lewat WhatsApp |
| Pergerakan persediaan | Status setiap unit (di rak, dipesan, di luar, telat, servis). Setiap serah terima dan pengembalian tercatat beserta kondisi komponennya |
| Mengurangi kesalahan pencatatan | Cek ketersediaan otomatis per unit, paket sadar unit, checklist komponen wajib saat keluar dan kembali |

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| --- | --- | --- | --- |
| 1 | Navigasi ke fitur utama | Petugas, pemilik | Navigasi bawah 4 menu di HP, sidebar dengan grup Meja, Rak, Uang & orang di desktop. Tautan "Lewati ke konten", bisa diciutkan |
| 2 | Pencarian dan penyaringan | Petugas, pemilik | Pencarian global barang, penyewa, dan nomor tiket (pintasan `/`), filter rak, filter status tiket, pilih rentang tanggal |
| 3 | Hari ini / Meja sewa | Petugas | Kalimat ringkasan ("3 barang kembali hari ini, 1 belum datang"), tiket belum kembali, kembali nanti, keluar hari ini, Chat WA |
| 4 | Katalog barang dan ketersediaan | Petugas | Kartu foto dengan slider, pilih banyak unit, alasan saat tidak tersedia, paket otomatis nonaktif kalau isinya bentrok atau dipilih terpisah, bar total |
| 5 | Buat tiket | Petugas | Penyewa lama atau baru, jaminan KTP/KTM/SIM, jam ambil dan janji balik, DP, ringkasan biaya, cek bentrok dengan jam sebenarnya |
| 6 | Serahkan barang | Petugas | Checklist komponen (wajib dicentang atau diberi catatan), foto kondisi keluar (kamera HP, dikompres ke WebP), lunas atau bayar nanti |
| 7 | Terima barang | Petugas | Foto keluar dan kembali berdampingan, catat rusak, komponen kurang jadi tagihan ganti, denda telat otomatis, nota, cap LUNAS, jaminan dikembalikan |
| 8 | Kalender rak | Pemilik | 10 hari per unit, empat jenis bar (di luar, dipesan, belum kembali, tertahan paket), navigasi minggu, panah keyboard |
| 9 | Barang & komponen | Pemilik | Tambah atau ubah unit, komponen dengan harga ganti, foto, paket bundling, status servis atau nonaktif |
| 10 | Balik modal | Pemilik | Persen balik modal per unit, total pendapatan, urutan tertinggi atau terendah, sewa paket dibagi ke unit isinya |
| 11 | Denda & jaminan, Pelanggan | Pemilik | Jaminan yang masih ditahan, tiket belum lunas, denda terkumpul, riwayat dan catatan pelanggan |
| 12 | Akun dan tema | Semua | Masuk, daftar toko 2 langkah, "Coba dengan data contoh", reset data contoh, mode Sistem / Terang / Gelap dan gaya Meja / Studio / Kaca (kaca cair ala macOS 26) / Kontras |
| 13 | Katalog 3D | Petugas, pemilik | Sakelar Foto / 3D di katalog dan model 3D di detail barang. "Bentuk" untuk melihat barang dari semua sisi, "Isi tas" menjajarkan semua komponen di meja supaya jelas apa yang harus kembali. Bisa diputar dengan seret, cubit, atau keyboard; label gantung berkode unit ikut tampil |
| 14 | Halaman depan | Calon pengguna, juri | Cerita bergulir dengan GSAP ScrollTrigger: pertanyaan pembuka, catatan berserakan yang dirapikan jadi satu tiket, alur menyewakan 4 langkah (disematkan di desktop), pembeda Sewain, lalu ajakan daftar atau coba data contoh. Tata letak tetap utuh tanpa animasi saat reduced motion |
| 15 | Aplikasi penyewa | Penyewa | Daftar dengan nomor WA atau "Coba sebagai penyewa". Sewaku berisi pengingat (siap diambil, 24 jam dan 2 jam sebelum balik, telat dengan denda berjalan), sewa aktif, booking, riwayat. Cari barang per toko, ajukan booking (barang ditahan sampai toko menjawab), batalkan, detail sewa dengan garis waktu, komponen yang harus kembali, tagihan, Tambah ke kalender (berkas .ics dengan alarm), dan Kabar |
| 16 | Booking dua arah | Petugas, pemilik, penyewa | Permintaan booking di Hari ini dengan lencana, tinjau profil penyewa (pelanggan lama, riwayat telat), terima jadi tiket atau tolak dengan alasan, bar "diajukan" di kalender rak. Tab toko dan tab penyewa di satu browser langsung saling memberi kabar tanpa dimuat ulang |

## 4. Teknologi yang Digunakan

- Teknologi frontend: SvelteKit 2, Svelte 5 (runes), TypeScript strict, Tailwind CSS v4 dengan token desain sendiri, `adapter-static` (SPA), GSAP 3 + Flip untuk animasi (dibungkus di `src/lib/motion/`, dimuat saat browser senggang), Lucide untuk ikon, Instrument Sans, Bricolage Grotesque, dan Geist Mono (self-host), three.js untuk katalog 3D (model prosedural, dimuat hanya saat tampilan 3D dibuka). Empat gaya tampilan (Meja, Studio, Kaca, Kontras) x terang/gelap lewat token CSS `light-dark()`, kontrasnya diuji otomatis.
- Dua arah tanpa server: toko dan penyewa membaca data yang sama di `localStorage`; event `storage` membuat tab lain memuat ulang dan menampilkan kabar baru, semua penulisan memakai pola baca-ubah-simpan supaya tab tidak saling menimpa. Pengingat memakai berkas kalender (.ics, RFC 5545) dan Notification API saat tab terbuka. **Batasnya:** sinkron langsung hanya antartab di satu browser; antarperangkat lewat tautan WhatsApp dan berkas kalender, karena sinkron sungguhan butuh server (di luar lingkup lomba frontend).
- Sumber data: data simulasi di `localStorage` per toko, dengan versi skema dan migrasi. Data contoh dibuat relatif terhadap hari ini dengan jam demo 18.55, jadi skenario telat selalu sama kapan pun dibuka.
- Pengujian: Vitest (aturan bisnis, format, penyimpanan, data contoh, lapisan animasi), Playwright (alur juri di HP dan desktop), axe-core (aksesibilitas semua rute di dua tema).
- Hosting: VPS sendiri (Docker: build pnpm lalu nginx, di belakang Caddy dengan HTTPS), deploy otomatis per push ke `main`.

## 5. Alur Pengguna

Alur yang didemokan (semuanya bisa dengan keyboard saja, di HP maupun desktop):

0. **Halaman depan.** Buka `/`, gulir untuk melihat alur menyewakan dalam 4 langkah, lalu tekan "Coba dengan data contoh" (atau buka `/masuk`).
1. **Masuk.** Tekan "Coba dengan data contoh", langsung masuk ke toko demo Rana Kamera.
2. **Hari ini.** Muncul "3 barang kembali hari ini, 1 belum datang." Tiket Dimas (Sony A6400 #2) ditandai telat 2 jam 10 menit.
3. **Terima barang Dimas.** Bandingkan foto keluar dan kembali, centang komponen. Baterai NP-FW50 hanya kembali 1 dari 2 (tekan "Kurang"). Aplikasi menghitung telat 2 jam × Rp 15.000 = Rp 30.000 dan ganti baterai Rp 75.000. Tombol "Selesai, tagih 105.000". Nota tercap LUNAS, KTP Dimas dikembalikan, CAM-02 kembali ke rak.
4. **Sewa baru.** Buka Barang, tanggal 10 sampai 12 Des. Unit yang bentrok pindah ke "Tidak bisa di tanggal itu" beserta alasannya. Pilih Fujifilm X-T30 #2 dan Rode Wireless GO. Paket Vlog otomatis nonaktif karena Rode sudah dipilih terpisah. Total Rp 300.000.
5. **Buat tiket.** Isi penyewa, jaminan KTM, janji balik, DP. Nomor WA yang salah ditolak dengan pesan cara memperbaikinya.
6. **Serahkan.** Checklist komponen dan foto kondisi keluar, lalu tiket berpindah ke "di luar".
7. **Desktop.** Kalender rak memperlihatkan perubahan tadi: CAM-02 kembali kosong, CAM-04 dan AUD-01 terisi 10 sampai 12 Des. Buka Balik modal untuk melihat persentase per unit.
8. **Saling tahu saat barang kembali.** Buka tab kedua di `/masuk?ganti=1` (atau menu akun toko, "Buka tab untuk penyewa"), tekan "Coba sebagai penyewa". Dimas melihat kartu merah telat 2 j 10 m dengan denda Rp 30.000. Saat tab toko menerima barang Dimas, tab penyewa langsung menampilkan "SW-1207 selesai".
9. **Booking dari penyewa.** Di tab penyewa: Cari barang, Rana Kamera, DJI Osmo Pocket 3, Ajukan booking dengan jaminan KTP. Tab toko langsung menampilkan "Booking baru dari Dimas (BK-0002)". Buka, Terima. Tab penyewa mendapat kabar diterima dan tiketnya bisa ditambahkan ke kalender HP.

## 6. Menjalankan Karya

Butuh Node.js 20.19 atau lebih baru dan pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # svelte-check dan tipe
pnpm test         # Vitest
pnpm test:e2e     # Playwright (membangun dan menjalankan preview sendiri)
pnpm build        # situs statis di folder build/
pnpm foto         # proses ulang foto contoh dari scripts/foto-mentah/ (sharp)
```

Data tersimpan di `localStorage` browser. Untuk kembali ke keadaan awal, buka Pengaturan lalu **Reset data contoh**, atau masuk lagi lewat "Coba dengan data contoh".

Catatan keamanan: akun dan kata sandi hanya simulasi di browser untuk keperluan demo. Kata sandi disimpan sebagai hash SHA-256 lewat Web Crypto, bukan sistem autentikasi sungguhan.

## 7. Pengujian Fungsional

Hasil dari `pnpm test` (127 unit test) dan `pnpm test:e2e` (60 tes Playwright, viewport HP 390 px dan desktop 1440 px, reduced motion). Tes masuk dengan akun penyewa contoh membaca `SEWAIN_SANDI_PENYEWA` karena kata sandinya tidak disimpan di repo.

| Skenario | Hasil yang diharapkan | Hasil aktual | Status |
| --- | --- | --- | --- |
| Buka menu utama | Halaman tujuan tampil, menu aktif ditandai | Navigasi bawah dan sidebar membuka semua rute, label aktif berpindah | Lulus |
| Masuk dengan data contoh | Masuk ke Rana Kamera, ringkasan "3 barang kembali hari ini, 1 belum datang." | Sesuai, Dimas lewat 2 jam 10 menit | Lulus |
| Terima barang Dimas | Tagih Rp 105.000 (telat Rp 30.000 + baterai Rp 75.000), LUNAS, KTP dikembalikan | Sesuai, CAM-02 kembali ke rak | Lulus |
| Katalog 10 sampai 12 Des | X-T30 #2 + Rode = Rp 300.000, Paket Vlog nonaktif dengan alasan | Sesuai | Lulus |
| Buat tiket dengan WA salah | Pesan "Awali dengan 08 atau +62, minimal 10 angka.", fokus ke field | Sesuai, setelah diperbaiki tersimpan sebagai SW-1218 | Lulus |
| Serahkan tanpa checklist | Pesan meminta centang atau catatan; setelah lengkap status jadi di luar | Sesuai | Lulus |
| Kalender setelah alur | CAM-02 kosong, CAM-04 dan AUD-01 terisi penyewa baru | Sesuai | Lulus |
| Rute butuh login | Diarahkan ke Masuk lalu kembali ke rute asal; kata sandi salah ditolak | Sesuai | Lulus |
| Daftar toko 2 langkah | Ringkasan galat saat kosong, toko baru terbuka setelah langkah 2 | Sesuai | Lulus |
| Navigasi papan ketik | Fokus dapat diikuti, "Lewati ke konten" di tab pertama | Alur masuk sampai Terima barang selesai dengan keyboard | Lulus |
| Aksesibilitas (axe) | Tanpa pelanggaran serius di semua rute | 32 rute toko dan penyewa × 4 gaya × 2 tema × 2 viewport bersih | Lulus |
| Masuk sebagai penyewa | "Coba sebagai penyewa" membuka Sewaku Dimas dengan kartu telat dan denda Rp 30.000; rute toko dialihkan | Sesuai | Lulus |
| Daftar sebagai penyewa | Galat saat kosong, nomor yang sudah dipakai ditolak, lalu masuk lagi dengan nomor WA format +62 | Sesuai | Lulus |
| Booking dari penyewa | Galat jaminan dan jam tutup, booking BK-0002 menunggu, bisa dibatalkan | Sesuai | Lulus |
| Dua tab: barang Dimas diterima | Tab penyewa langsung menampilkan SW-1207 selesai tanpa dimuat ulang; sesi tiap tab tetap | Sesuai | Lulus |
| Dua tab: booking diterima | Tab toko mendapat kabar BK-0002, Terima jadi SW-1218 berlabel "Dari aplikasi penyewa", tab penyewa mendapat kabar diterima | Sesuai | Lulus |
| Tolak booking | Alasan wajib, alasan cepat, booking hilang dari Hari ini | Sesuai | Lulus |
| Privasi penyewa | Tiket dan booking orang lain tidak bisa dibuka; alasan tidak tersedia tanpa nama penyewa lain | Sesuai | Lulus |
| Pengingat | Detail sewa: denda berjalan, komponen yang harus kembali, berkas kalender .ics dengan alarm 2 jam; Kabar dengan tanda baru | Sesuai | Lulus |
| Tampilan mobile | Antarmuka responsif 360 sampai 1440 px | Dicek di 360, 390, 768, 1024, 1440 dalam dua tema | Lulus |
| Tema | Pilihan tersimpan, tidak berkedip saat dimuat ulang | Sesuai | Lulus |
| Penyimpanan penuh | Pesan jelas, data lama tetap terbaca | Sesuai | Lulus |
| Toko tanpa barang, rute tidak ada | State kosong dan halaman 404 dengan jalan keluar | Sesuai | Lulus |
| Aturan bisnis | Denda (toleransi 15 menit, lebih dari 12 jam = 1 hari), paket bentrok, batas `[mulai, selesai)`, balik modal, booking (tahan unit, kedaluwarsa, terima, tolak, batal), pengingat, kabar, berkas kalender | 127 unit test | Lulus |
| Performa | Lighthouse mobile ≥ 90, CLS < 0,05 | Performance 94, Accessibility 100, Best Practices 100, CLS 0 (halaman Masuk, produksi VPS) | Lulus |

## 8. Tautan Karya

- **Website yang sudah di-deploy:** <https://sewain.benditandayusaputra.io>
- **Repository source code:** <https://github.com/benditandayusaputra/sewain>
- **Video demo (maksimal 3 menit):** [tautan YouTube unlisted atau Google Drive] (rekaman dibuat ulang dengan `node scripts/video.mjs`)
- **Dokumen ringkasan PDF (3 sampai 5 halaman):** [docs/ringkasan-sewain.pdf](docs/ringkasan-sewain.pdf)

Pastikan seluruh tautan dapat diakses oleh dewan juri selama penjurian.

## 9. Akun Demonstrasi untuk Juri

Juri bisa langsung menekan **"Coba dengan data contoh"** (toko) atau **"Coba sebagai penyewa"** (Dimas) di halaman Masuk tanpa akun. Ada juga dua akun penyewa contoh (Dimas dan Rara Anindita, masuk dengan nomor WA). Kredensial akun demo dikirim lewat kanal pengumpulan resmi, bukan di README ini.

## 10. Tim Pengembang

[Isi nama anggota bila seluruhnya setuju dipublikasikan.]

## 11. Lisensi dan Atribusi

Kode sumber: [pilih lisensi, misalnya MIT]. Logo, ilustrasi, dan desain antarmuka adalah karya tim.

| Pustaka / aset | Lisensi |
| --- | --- |
| SvelteKit, Svelte, Vite | MIT |
| Tailwind CSS | MIT |
| Lucide (`@lucide/svelte`) | ISC |
| GSAP 3 + Flip + CustomEase + ScrollTrigger | Standard "No Charge" GSAP License (gratis, tetapi bukan lisensi OSI; semua pemanggilan dibatasi di `src/lib/motion/` supaya mudah diganti Motion yang MIT) |
| Instrument Sans, Bricolage Grotesque, Geist Mono (Fontsource) | SIL Open Font License 1.1 |
| three.js (katalog 3D) | MIT. Model 3D dibuat sendiri secara prosedural di `src/lib/tiga/model.ts`, tanpa berkas unduhan |
| sharp (skrip foto, tidak ikut ke browser) | Apache-2.0 |
| Vitest, Playwright, axe-core (pengujian) | MIT, Apache-2.0, MPL-2.0 |
| Foto contoh (35 foto) dan latar halaman depan (4 foto) | Unsplash License, CC0, CC BY, dan CC BY-SA dari Wikimedia Commons. Nama fotografer, lisensi, dan tautan setiap foto ada di [static/foto/KREDIT.md](static/foto/KREDIT.md) dan halaman Tentang di aplikasi |

Beberapa foto adalah produk sejenis, bukan model yang persis sama (misalnya RØDE Wireless GO II untuk Rode Wireless GO); keterangannya tercatat di `design/foto-manifest.json`. Dokumen perancangan ada di [docs/PRD.md](docs/PRD.md), [docs/DESIGN.md](docs/DESIGN.md), dan [docs/MOTION.md](docs/MOTION.md).

---

**AXIS 2026**  
*Where Innovation Meets Web Technology.*

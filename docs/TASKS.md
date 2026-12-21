# Sewain · Task list

Kerjakan berurutan per milestone. Setiap task selesai kalau **kriteria terima** terpenuhi dan `pnpm check && pnpm test` lulus. Centang `[x]` di file ini setelah selesai, lalu commit dengan ID task di pesan commit (misalnya `T08: hitung denda telat`).

Acuan: `docs/PRD.md` (apa dan aturannya), `docs/DESIGN.md` (tampilan), `docs/MOTION.md` (animasi dan skeleton), `design/html/` (layar jadi), `design/foto-manifest.json` (foto contoh).

---

## M0 · Fondasi (9 sampai 10 Des)

- [x] **T01 Repo dari template.** Buat repo publik dari `axis-competition/submission-template`. Pertahankan `README.md` dan `docs/` bawaan template, lalu taruh aplikasi di root.
  Terima: struktur template utuh, `pnpm dev` jalan.
- [x] **T02 Scaffold.** SvelteKit 2 + Svelte 5 + TypeScript strict, `adapter-static` dengan fallback `index.html`, Tailwind v4, ESLint + Prettier, Vitest, Playwright.
  Terima: `pnpm build` menghasilkan SPA statis, dan rute yang di-refresh tidak 404 di Vercel.
- [x] **T03 Token dan font.** Impor `design/tokens.css`, petakan ke tema Tailwind (`bg-bg`, `text-mu`, `bg-pri-btn`, dan seterusnya). Self-host Plus Jakarta Sans dan Geist Mono. Gaya `:focus-visible` global.
  Terima: tidak ada hex di komponen, hanya token.
- [x] **T04 Tema.** Store tema (sistem, terang, gelap) yang disimpan di `localStorage`, ditambah skrip inline di `app.html` supaya tidak berkedip. Ikuti perubahan `prefers-color-scheme` secara langsung.
  Terima: berganti tema tanpa reload, dan setelah reload tidak ada kedipan.
- [x] **T05 Logo dan meta.** Favicon SVG, apple-touch-icon, manifest (ikon 192, 512, maskable), judul, dan meta description dari `logo/`. Salin `design/illustrations/` ke `static/ilustrasi/`.
- [x] **T06 Deploy awal.** Hubungkan ke Vercel, siapkan preview per push.
  Terima: URL publik bisa dibuka.

## M1 · Domain, data, dan foto (12 sampai 13 Des)

- [x] **T07 Tipe dan skema.** Salin model data PRD bagian 8 ke `src/lib/domain/types.ts`.
- [x] **T08 Aturan bisnis (fungsi murni + unit test).** `isUnitTersedia`, `isPaketTersedia` (termasuk bentrok dengan keranjang), `hariSewa`, `hitungDendaTelat`, `hitungGantiKomponen`, `hitungTagihan`, `persenBalikModal`, `statusTiket` (termasuk telat), `nomorTiketBerikut`.
  Terima: tes mencakup kasus Dimas (Rp 30.000 + Rp 75.000 = Rp 105.000), toleransi 15 menit, telat lebih dari 12 jam, paket bentrok, dan batas rentang `[mulai, selesai)`.
- [x] **T09 Penyimpanan.** Repositori `localStorage` per toko, dengan versi skema, migrasi, penanganan kuota penuh, dan store reaktif (runes) di atasnya.
  Terima: data tetap ada setelah reload, dan error penyimpanan tampil sebagai pesan.
- [x] **T10 Ambil foto contoh dari internet.** Untuk setiap entri di `design/foto-manifest.json` (35 foto: 27 foto unit, 2 foto kondisi, 6 thumbnail komponen):
  1. Cari di sumber yang diizinkan manifest (Unsplash, Pexels, Pixabay, Wikimedia Commons) memakai kata kunci di `cari`. Pilih foto yang sesuai `ketentuan`: produk terlihat jelas, tanpa wajah orang, gaya foto senada (hangat, terang, latar polos atau meja kayu).
  2. Jangan ambil dari sumber di `sumber_dilarang`. Kalau tidak menemukan model yang persis sama, pakai foto produk sejenis dan catat di kolom `catatan`.
  3. Unduh foto asli ke `scripts/foto-mentah/` (folder ini diabaikan git), lalu buat `scripts/proses-foto.ts` memakai `sharp` untuk crop 4:5 (foto unit), resize sisi terpanjang 1200 px, ekspor WebP kualitas 78, maksimal 120 KB, ke path di kolom `file`. Buat juga versi kecil 480 px dengan akhiran `-480.webp` untuk `srcset`.
  4. Isi `sumber`, `url_halaman`, `fotografer`, dan `lisensi` di manifest. Buat `static/foto/KREDIT.md` dari manifest, dan tampilkan kreditnya di halaman Tentang serta README bagian 11.
  Terima: 35 file ada, total ukuran folder `static/foto/` di bawah 3 MB, setiap foto punya sumber dan lisensi yang terisi, dan tidak ada foto dari sumber terlarang.
- [x] **T11 Seed data contoh.** Generator dari PRD bagian 9 yang relatif ke hari ini, dengan jam demo 18.55 di mode contoh, dan memakai foto dari T10. Ada fungsi `resetDataContoh()`.
  Terima: angka di Hari ini dan Barang sama persis dengan export desain.
- [x] **T12 Format.** Helper rupiah, jam `16.45`, tanggal `Rab, 9 Des`, dan durasi "2 jam 10 menit" dengan `id-ID` dan zona Asia/Jakarta.

## M2 · Komponen dasar, animasi, dan skeleton (13 Des)

- [x] **T13 Komponen UI.** Button (utama, sekunder, teks), Field (label, bantuan, error, `aria-*`), PasswordField (tombol tampilkan, meter kekuatan), Chip/Tag (toggle dan radio), Stempel, KodeUnit (mono), Uang, TiketCard (dengan perforasi), Sheet/Dialog (menahan fokus), Toast (`aria-live`), EmptyState, Foto (dengan `srcset`, `loading="lazy"`, dan skeleton saat memuat).
  Terima: halaman `/dev/komponen` menampilkan semuanya di dua tema dan semuanya bisa dipakai dengan keyboard.
- [x] **T14 Lapisan animasi GSAP.** Pasang `gsap`, buat `src/lib/motion/` sesuai MOTION.md bagian 2 dan 3: token, `gsap.context` dengan cleanup, `gsap.matchMedia` untuk reduced motion, dan Svelte actions `use:masuk`, `use:stagger`, `use:ayun`, `use:hitung`, helper Flip, serta helper stempel. Komponen tidak boleh mengimpor `gsap` langsung.
  Terima: dengan reduced motion aktif, tidak ada gerakan selain fade pendek. Tidak ada tween yang tertinggal setelah pindah rute (cek lewat `gsap.globalTimeline.getChildren()` di tes).
- [x] **T15 Skeleton.** Kelas `.skeleton` (CSS di MOTION.md bagian 5) dan komponen `SkeletonTiket`, `SkeletonBaris`, `SkeletonKatalog`, `SkeletonKalender`, `SkeletonFoto`, `SkeletonNota`. Ada helper muat awal yang menahan skeleton minimal 300 ms dan maksimal 700 ms, hanya di muat pertama per sesi.
  Terima: tidak ada pergeseran tata letak saat konten menggantikan skeleton (CLS 0 di Lighthouse), ada `aria-busy`, dan kilau berhenti saat reduced motion.
- [x] **T16 Shell aplikasi.** Navigasi bawah HP (4 menu, sobekan tiket, label aktif dengan animasi A4) dan sidebar desktop (grup, submenu tali, pemilih toko, pilihan tema, tombol ciutkan, animasi A5), dipilih berdasarkan breakpoint. Ada tautan "Lewati ke konten" dan transisi rute A1.
  Terima: cocok dengan `03-hp-hari-ini` dan `08-desktop-meja-sewa`.

## M3 · Layar inti P0 (14 sampai 18 Des)

Setiap layar di milestone ini wajib punya versi skeleton (T15) dan animasi yang disebut di MOTION.md bagian 4.

- [x] **T17 Masuk dan Daftar.** Sesuai `01`, `02`, `06`, `07`, dengan animasi ilustrasi A15 dan getar error A16. Daftar langkah 2 berisi jam buka, denda per jam, toleransi, dan unit pertama (boleh dilewati). Validasi saat blur dan submit. "Coba dengan data contoh" langsung masuk ke toko demo. Rute yang butuh login diarahkan ke Masuk.
  Terima: semua error field tampil dengan pesan yang menyebut cara memperbaiki.
- [x] **T18 Hari ini (HP) dan Meja sewa (desktop).** Kalimat ringkasan dinamis (A3), bagian belum kembali, kembali nanti, dan keluar hari ini (A2), dengan aksi Chat WA, Terima barang, dan Serahkan.
- [x] **T19 Katalog Barang.** Pemilih rentang tanggal, filter rak, grid foto dengan slider scroll-snap dan titik indikator, pilih banyak unit (A6), paket nonaktif dengan alasan, baris "Tidak bisa di tanggal itu" dengan alasan (A7), dan bar total berbentuk tiket dengan tombol "Buat tiket" (A8).
  Terima: skenario PRD alur nomor 4 menghasilkan Rp 300.000.
- [x] **T20 Buat tiket.** Cari atau tambah pelanggan, jaminan, jam ambil dan janji balik, DP, ringkasan biaya, simpan dengan nomor SW berikutnya.
- [x] **T21 Serahkan.** Checklist komponen (semua wajib dicentang atau diberi catatan, A9), unggah atau ambil foto (`<input type="file" accept="image/*" capture>`, dikompres ke WebP dengan skeleton "Memproses foto…"), lalu status berubah jadi di luar (A12).
- [x] **T22 Terima barang.** Sesuai `05`: foto berdampingan, Sudah ada / Catat rusak, checklist dengan jumlah (1/2) dan A9, nota dengan baris tagihan (A10), tombol "Selesai, tagih …", cap LUNAS (A11), jaminan dikembalikan, unit kembali ke rak, dan Kirim nota lewat `wa.me`.
  Terima: alur Dimas berjalan persis seperti PRD alur nomor 3.
- [x] **T23 Kalender rak.** 10 hari, navigasi minggu (A13), kelompok per rak, empat jenis bar, kolom hari ini, tooltip, bar baru tumbuh (A14), dan bar sebagai tombol yang membuka tiket.
  Terima: label tidak terpotong, dan bisa dipakai dengan panah keyboard.

## M4 · Layar P1 (19 sampai 20 Des)

- [x] **T24 Kelola barang dan komponen** (F09), termasuk paket dan unggah foto.
- [x] **T25 Balik modal** (F10): daftar unit dengan bar persen (A18), urutan, dan total pendapatan.
- [x] **T26 Denda & jaminan** (F11) dan **Pelanggan** (F12).
- [x] **T27 Jadwal (HP).** Versi ringkas kalender per unit.
- [x] **T28 Pengaturan dan Tentang.** Profil toko, tarif denda, tema, reset data contoh (dengan konfirmasi), keluar, dan halaman Tentang berisi kredit foto dan lisensi pustaka.

## M5 · Mutu (21 Des)

- [x] **T29 Aksesibilitas.** Jalankan axe di semua rute lewat Playwright tanpa pelanggaran serius. Uji keyboard-only untuk alur utama. Cek semua animasi dan skeleton dengan reduced motion.
- [x] **T30 Responsif.** Cek di lebar 360, 390, 768, 1024, 1280, dan 1440, dalam dua tema.
- [x] **T31 E2E alur utama.** Tes Playwright untuk PRD alur nomor 1 sampai 7 di viewport HP dan desktop. Jalankan dengan `reducedMotion: 'reduce'` supaya tes stabil.
- [x] **T32 Performa.** Lighthouse mobile ≥ 90 (Performance, Accessibility, Best Practices), CLS di bawah 0,05. GSAP hanya dimuat di rute yang memakainya (dynamic import di `src/lib/motion/`).
- [x] **T33 State kosong dan error.** Toko tanpa barang, tanpa tiket hari ini, foto gagal dimuat, penyimpanan penuh, dan rute tidak ditemukan.

## M6 · Luaran lomba (22 sampai 25 Des)

- [x] **T34 README** sesuai 11 bagian template, termasuk tabel fitur, tabel uji fungsional (diisi dari hasil T31), cara menjalankan, dan lisensi (SvelteKit MIT, Tailwind MIT, Lucide ISC, font OFL, GSAP Standard No Charge License, sharp Apache-2.0, foto sesuai `static/foto/KREDIT.md`, ilustrasi dan logo karya sendiri).
- [ ] **T35 Video demo** maksimal 3 menit sesuai PRD bagian 12.
  Status: rekaman 2 menit dengan keterangan di layar sudah dibuat (`pnpm exec node scripts/video.mjs`, hasil di `../luaran/sewain-demo.webm`). Tinggal tambah narasi suara bila perlu, unggah ke YouTube (unlisted) atau Drive, dan isi tautannya di README bagian 8.
- [ ] **T36 PDF ringkasan** tepat 3 sampai 5 halaman, dengan tangkapan layar hasil implementasi.
  Status: `docs/ringkasan-sewain.pdf` (4 halaman) dibuat oleh `node scripts/luaran.mjs`. Tinggal isi identitas tim di `scripts/identitas.json` lalu jalankan ulang.
- [ ] **T37 Pemeriksaan akhir (24 Des).** (Perlu dilakukan tim: kirim akun demo `demo@ranakamera.id` lewat kanal resmi.) Semua tautan publik bisa dibuka di jendela incognito, checklist guidebook sudah dicentang, kredit foto lengkap, dan akun demo dikirim lewat kanal resmi.
- [ ] **T38 Submit** sebelum 25 Des 23.59 WIB.

## M9 · Dua arah: toko dan penyewa (22 sampai 24 Des)

Rencana dan alasan: `docs/RENCANA-DUA-ARAH.md`.

- [x] **P01 Domain.** Tipe `Permintaan` dan `AkunPenyewa`, alasan `diajukan` di `cekUnit`/`cekPaket`, `statusPermintaan` (kedaluwarsa dihitung), `buatPermintaan`, `terimaPermintaan` (tiket baru, nomor SW berikutnya, pelanggan dicocokkan lewat WA), `tolakPermintaan`, `batalkanPermintaan` (`domain/permintaan.ts`), `pengingatTiket`, `kabarPenyewa`, `kabarToko` (`domain/pengingat.ts`), teks alasan untuk penyewa (`tampil.ts`), dan berkas `.ics` (`ics.ts`).
  Terima: unit test untuk tahan unit, bentrok saat terima, kedaluwarsa, pengingat 24 jam dan 2 jam, telat Dimas Rp 30.000 di sisi penyewa, dan alasan tanpa nama penyewa lain.
- [x] **P02 Data.** Kunci `sewain:permintaan:<tokoId>` dan `sewain:dilihat:<akunId>`, tulis dengan pola baca, ubah, simpan (repo dan `toko.ubah`), booking masuk ke konteks ketersediaan toko, akun penyewa Dimas dan Rara (`AKUN_PENYEWA_DEMO`, didaftarkan saat masuk di P03), pelanggan Rara dengan satu riwayat, dan BK-0001. Skema tidak perlu naik versi: `DataToko` tidak berubah bentuk (`permintaanId` opsional).
  Terima: tes seed membuktikan angka PRD bagian 9 tidak berubah.
- [x] **P03 Sesi dan sinkron.** Sesi per tab (`sessionStorage` dulu, dikunci ke tab saat dipulihkan), `sesi.penyewa` di samping `sesi.akun`, akun penyewa di `sewain:akun-penyewa`, masuk diarahkan sesuai peran, "Coba sebagai penyewa" tanpa mereset data contoh, `/masuk?ganti=1` dan menu "Buka tab untuk penyewa", `/daftar/penyewa`, rute `/sewa` dengan penjaga sesi, dan event `storage` yang memuat ulang data serta mengumumkan kabar baru lewat toast (e2e `dua-arah.spec.ts`).
- [x] **P04 Layar penyewa.** Sewaku (kalimat ringkasan, kartu pengingat dengan denda berjalan, sewa aktif, booking, riwayat), Cari barang (`/sewa/cari`, katalog `/sewa/toko/[id]`, form `/sewa/toko/[id]/booking`), detail `/sewa/[kode]` untuk SW dan BK (garis waktu, komponen yang harus kembali, tagihan, Tambah ke kalender, Chat toko, Batalkan), Kabar dengan tanda baru, navigasi bawah 3 menu dan menu header desktop. Tanda baca kabar memakai daftar id karena jam data contoh beku.
- [x] **P05 Sisi toko.** Seksi Permintaan booking di Hari ini (HP dan panel), `/permintaan/[kode]` dengan profil penyewa (pelanggan lama, riwayat telat), cek bentrok, Terima (tiket SW berikutnya, ditarik lagi kalau status booking gagal disimpan) dan Tolak dengan alasan cepat, bar kelima "diajukan" di kalender rak dan jadwal HP, lencana di navigasi bawah dan sidebar, label "Dari aplikasi penyewa" di detail tiket.
- [x] **P06 Pengingat.** Kartu pengingat di Sewaku (telat dengan denda berjalan, 2 jam, 24 jam, siap diambil), toast antartab, berkas kalender dengan alarm 1 hari dan 2 jam, dan notifikasi browser saat tab di belakang (`src/lib/notifikasi.ts`, izin lewat tombol di Kabar).
- [x] **P07 Halaman depan.** Bagian 03 Dua arah (empat kejadian dari sisi penyewa dan toko, dua HP dengan titik sinkron, gerak L9), salinan hero menyebut penyewa, tautan "Coba sebagai penyewa" di hero, menu "Untuk penyewa", tautan daftar penyewa di ajakan akhir.
- [x] **P08 Uji.** E2E dua tab untuk alur juri 8 dan 9 (`dua-arah.spec.ts`, 12 tes), axe untuk rute penyewa dan booking di empat gaya x dua mode, penjaga spasi untuk layar penyewa termasuk form booking. Tinjauan keamanan: pengalihan `?ke=` dicek sesudah diurai browser, booking rusak di penyimpanan dilewati, kata sandi akun penyewa contoh tidak ada di repo (hanya hash, kata sandi baru acak).
- [x] **P09 Dokumen dan luaran.** PRD bagian 3, 4, 5, 6, 7, 8, 9, dan 13, DESIGN bagian 13 dan 14, MOTION L9, README (fitur 15 dan 16, teknologi dan batas sinkron satu browser, alur 8 dan 9, akun demo, tabel uji), PDF ringkasan 5 halaman dengan halaman dua arah, video demo 2 menit 16 detik dengan segmen dua arah, tangkapan layar diperbarui.
  Sisa manual: isi identitas tim lalu jalankan ulang `node scripts/luaran.mjs` (T36), unggah video (T35), dan kirim akun toko serta akun penyewa ke juri lewat kanal resmi (T37).

## M8 · Halaman depan (21 Des)

- [x] **L01 Halaman depan.** `/` berisi hero, masalah, alur menyewakan 4 langkah, pembeda, pita kode, dan ajakan akhir (DESIGN.md bagian 13), gerak ScrollTrigger L1 sampai L8 (MOTION.md bagian 6), 4 foto latar Unsplash lewat `pnpm foto`, e2e halaman depan + axe + penjaga spasi.
- [x] **L02 Hero dua arah.** Hero tidak lagi hanya bicara ke pemilik toko: judul "Toko tahu. Penyewa juga.", dua pintu setara (toko demo dan penyewa Dimas) menggantikan tombol oranye khusus toko, tiket meja toko berdampingan dengan kabar di HP penyewa, tombol header "Coba demo" ke pilihan peran (DESIGN.md bagian 13).

## M7 · Desain v2 (12 Des)

Rencana dan alasan: `docs/RENCANA-DESAIN-V2.md`.

- [x] **D01 Fondasi tipografi.** Instrument Sans + Bricolage Grotesque + Geist Mono (self-host), skala tipe sebagai token Tailwind, `tabular-nums` untuk mono, balance/pretty.
  Terima: tidak ada `text-[Npx]` tersisa di `src/`.
- [x] **D02 Sistem tema dua sumbu.** Mode (Sistem/Terang/Gelap) dan gaya (Meja/Studio/Kaca/Kontras), dipasang sebelum render pertama, pemilih di Pengaturan, sidebar, dan halaman masuk.
- [x] **D03 Palet dan uji kontras.** Delapan palet, uji Vitest untuk pasangan teks/latar penting.
- [x] **D04 Material kaca cair.** Wallpaper, kelas `.kaca`, filter lensa SVG, sidebar dan navigasi bawah melayang, sheet/menu/toast kaca, fallback reduced-transparency.
- [x] **D05 Komponen dasar.** Tombol, field, chip, stempel, kartu tiket, sheet, toast, header memakai token baru.
- [x] **D06 Halaman auth.** Masuk dan Daftar.
- [x] **D07 Halaman meja.** Hari ini, Tiket, Tiket baru, Detail tiket, Serahkan, Terima, Cari.
- [x] **D08 Halaman rak dan uang.** Barang, Rak, Detail barang, Jadwal, Kalender, Servis, Modal, Denda, Pelanggan, Pengaturan, Tentang, 404.
- [x] **D09 Katalog 3D.** three.js dinamis, model prosedural tiap jenis barang dan komponen, sakelar Foto/3D di katalog, tab 3D di detail barang, kontrol keyboard, fallback.
- [x] **D10 Dokumentasi.** DESIGN.md v2, README bagian lisensi (three.js, font baru), halaman Tentang.
- [x] **D11 Verifikasi.** check, test, build, e2e + axe lulus; cek visual 390 dan 1440 di empat gaya.

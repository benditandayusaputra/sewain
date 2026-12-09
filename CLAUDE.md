# CLAUDE.md · Sewain

Sewain adalah aplikasi web meja sewa untuk toko rental kamera, untuk lomba AXIS 2026 Kategori A. Hanya frontend, tanpa backend. Data disimpan di `localStorage`.

## Baca dulu
1. `docs/PRD.md`: fitur, alur utama juri, aturan bisnis, model data, data contoh.
2. `docs/DESIGN.md` dan `design/tokens.css`: semua keputusan visual.
   `docs/MOTION.md`: animasi GSAP dan skeleton loading.
   `design/foto-manifest.json`: foto contoh yang harus diambil dan lisensinya.
3. `design/html/index.html`: export statis tiap layar final (HP dan desktop, terang dan gelap). Ini acuan piksel, bukan kode untuk disalin.
4. `docs/TASKS.md`: kerjakan task berurutan, centang setelah selesai.

## Stack
SvelteKit 2, Svelte 5 (runes: `$state`, `$derived`, `$props`, `$effect`), TypeScript strict, Tailwind CSS v4, `adapter-static`, Lucide, GSAP 3 (+ Flip), sharp (skrip foto), Vitest, Playwright + axe. Package manager: pnpm.

## Perintah
- `pnpm dev` untuk server lokal
- `pnpm check` untuk svelte-check dan tipe
- `pnpm test` untuk Vitest
- `pnpm test:e2e` untuk Playwright
- `pnpm build` untuk build statis

## Struktur
```
src/lib/domain/      tipe, aturan bisnis murni (tanpa UI), dan unit test-nya
src/lib/data/        repositori localStorage, migrasi, seed data contoh
src/lib/stores/      store runes (sesi, toko, tema)
src/lib/ui/          komponen dasar (Button, Field, TiketCard, Stempel, ...)
src/lib/motion/      satu-satunya tempat yang mengimpor gsap (token, actions, Flip, stempel)
src/lib/format.ts    rupiah, jam, tanggal, durasi (id-ID, Asia/Jakarta)
src/routes/(auth)/   masuk, daftar
src/routes/(app)/    hari-ini, barang, tiket/[nomor], terima/[nomor], serahkan/[nomor], jadwal, modal, ...
static/              logo, ilustrasi, foto contoh (WebP) + foto/KREDIT.md
scripts/             proses-foto.ts (sharp), foto-mentah/ diabaikan git
```

## Aturan
- Warna, radius, dan font **hanya lewat token**. Jangan menulis hex di komponen.
- Oranye hanya untuk aksi utama dan "hari ini". Telat atau error selalu merah.
- Angka, jam, kode unit, nomor tiket, dan rupiah memakai font mono.
- Semua teks UI berbahasa Indonesia, menyapa dengan "kamu". **Jangan pakai em dash** di teks UI maupun dokumen. Pakai koma, titik dua, atau kurung.
- Aturan bisnis ditulis sebagai fungsi murni di `src/lib/domain/` dan wajib punya unit test. Komponen tidak menghitung denda atau ketersediaan sendiri.
- Aksesibilitas tidak bisa ditawar: elemen interaktif harus elemen asli (`button`, `a`, `input`), fokus terlihat, label untuk setiap field, `aria-live` untuk umpan balik, dan bisa dipakai dengan keyboard.
- Validasi form saat blur dan saat submit. Pesan error menyebut cara memperbaiki.
- Jangan menambah dependensi tanpa alasan. Catat lisensi setiap dependensi baru di README bagian 11.
- Animasi hanya lewat `src/lib/motion/`, hanya `transform` dan `opacity`, selalu dengan cleanup `gsap.context`, dan mati saat `prefers-reduced-motion`.
- Skeleton harus punya ukuran yang sama dengan kontennya (tanpa lompatan tata letak).
- Foto hanya dari sumber yang diizinkan di `design/foto-manifest.json`. Isi kolom sumber dan lisensi setiap kali mengunduh.
- Data contoh harus selalu menghasilkan angka yang sama dengan export desain (lihat PRD bagian 9).

## Selesai artinya
`pnpm check`, `pnpm test`, dan `pnpm build` lulus, layar cocok dengan export desain di kedua tema dan di lebar 390 serta 1440, dan task di `docs/TASKS.md` sudah dicentang.

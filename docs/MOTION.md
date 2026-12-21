# Sewain · Animasi (GSAP) dan Skeleton Loading

Animasi di Sewain punya satu tugas: **menjelaskan perubahan status barang**. Barang keluar, barang kembali, tiket lunas. Animasi bukan hiasan. Kalau sebuah animasi tidak menjelaskan apa pun, hapus.

## 1. Pustaka dan lisensi

- **GSAP 3** (`gsap` di npm), termasuk plugin `Flip` dan `CustomEase`. Sejak 2025 GSAP gratis untuk semua pemakaian di bawah *Standard "No Charge" GSAP License*.
- **Catatan lisensi untuk lomba:** lisensi GSAP itu gratis, tetapi **bukan lisensi open source** (OSI). Guidebook AXIS meminta pustaka open source. Karena itu:
  1. Semua pemanggilan GSAP hanya boleh ada di `src/lib/motion/` (lapisan pembungkus). Komponen tidak mengimpor `gsap` langsung.
  2. Tulis lisensinya apa adanya di README bagian 11.
  3. Kalau tim memutuskan main aman, ganti isi `src/lib/motion/` dengan **Motion** (`motion`, lisensi MIT) tanpa mengubah komponen.
- Skeleton memakai CSS murni, tanpa pustaka.

## 2. Token gerak

```ts
// src/lib/motion/tokens.ts
export const dur = { instan: 0.12, cepat: 0.2, sedang: 0.32, lambat: 0.5 } as const;
export const ease = {
  keluar: 'power2.out',            // elemen masuk ke layar
  masuk: 'power2.in',              // elemen keluar dari layar
  geser: 'power3.inOut',           // pindah posisi (Flip)
  stempel: 'back.out(2.2)',        // cap LUNAS, stempel
  pegas: 'elastic.out(1, 0.55)',   // label gantung berayun
} as const;
export const stagger = 0.04;       // jeda antar item daftar, maksimal 8 item yang dianimasikan
```

Aturan: tidak ada animasi lebih dari 0,5 detik kecuali ayunan label (0,8 detik). Jarak geser maksimal 12 px. Tidak ada animasi yang menahan pengguna: semua bisa diklik saat animasi berjalan.

## 3. Lapisan pembungkus

```
src/lib/motion/
  index.ts        registerPlugin(Flip, CustomEase), cek reduced motion, ekspor helper
  tokens.ts       durasi dan easing di atas
  actions.ts      Svelte actions: use:masuk, use:stagger, use:ayun, use:hitung
  flip.ts         helper Flip untuk perpindahan antar daftar
  stempel.ts      animasi cap (LUNAS, SIAP SEWA)
```

Pola wajib:
- Setiap action memakai `gsap.context()` dan memanggil `ctx.revert()` di `destroy`, supaya tidak ada tween yang bocor saat pindah rute.
- Gunakan `gsap.matchMedia()` dengan `(prefers-reduced-motion: reduce)`. Saat reduce aktif: tanpa geser, tanpa ayun, tanpa hitung angka. Hanya fade 0,12 detik atau langsung tampil.
- Animasikan `transform` dan `opacity` saja. Jangan animasikan `width`, `height`, `top`, atau `left`.
- Jangan animasikan saat render pertama di SSR. Mulai setelah `onMount`.

## 4. Katalog animasi

| ID | Di mana | Apa | Spesifikasi |
|---|---|---|---|
| A1 | Semua layar | Konten masuk setelah pindah rute | Seksi naik 8 px + fade, `dur.sedang`, `ease.keluar`, stagger antar seksi 0,06 |
| A2 | Hari ini, Meja sewa | Daftar tiket muncul | Kartu naik 8 px + fade, `stagger` 0,04, maksimal 8 kartu, sisanya langsung tampil |
| A3 | Hari ini | Kalimat ringkasan "1 belum datang" | Garis bawah merah tergambar dari kiri (`scaleX` 0 ke 1), `dur.lambat`, setelah A1 selesai |
| A4 | Navigasi bawah HP | Pindah menu | Label aktif bergeser ke menu baru dengan Flip (`ease.geser`, `dur.sedang`), lalu berayun kecil (rotasi 6° ke 0°, `ease.pegas`) |
| A5 | Sidebar desktop | Pindah menu | Label putih bergeser sepanjang tali dengan Flip, lalu berayun seperti A4 |
| A6 | Katalog Barang | Pilih unit | Kartu "ditekan" (scale 0,97 ke 1, `dur.cepat`), lalu label centang muncul dengan `ease.stempel` |
| A7 | Katalog Barang | Ganti tanggal | Kartu yang jadi tidak tersedia pindah ke baris "Tidak bisa di tanggal itu" dengan Flip. Yang tersedia mengisi celah |
| A8 | Bar total (tiket) | Total berubah | Angka rupiah dihitung naik atau turun (`dur.sedang`). Bar sedikit memantul (y 4 px ke 0) saat item bertambah |
| A9 | Terima barang | Centang komponen | Centang tergambar lewat `stroke-dashoffset`, `dur.cepat`. Komponen kurang: baris bergetar 2 kali (x ±3 px) dan berubah merah |
| A10 | Terima barang | Nota dihitung | Baris tagihan muncul satu per satu (stagger 0,05), total dihitung naik |
| A11 | Terima barang | Selesai dan lunas | Cap LUNAS jatuh: scale 1,6 ke 1, rotasi -18° ke -8°, opacity 0 ke 1, `ease.stempel`, `dur.sedang`. Getaran kecil di kartu nota (y 2 px) saat cap mendarat. Lalu toast "KTP Dimas sudah dikembalikan" |
| A12 | Serahkan | Barang keluar | Tiket bergeser ke kanan dan memudar (x 0 ke 24 px), status di kartu berganti ke "di luar" |
| A13 | Kalender rak | Ganti minggu | Grid bergeser 24 px ke arah navigasi + crossfade, `dur.sedang` |
| A14 | Kalender rak | Bar baru setelah tiket dibuat | Bar tumbuh dari kiri (`scaleX`, origin kiri), `dur.lambat`, satu kali |
| A15 | Masuk dan Daftar | Ilustrasi | Saat halaman dibuka, label oranye di rak berayun pelan sekali (`ease.pegas`). Kartu kelengkapan muncul dan tiga centang tergambar satu per satu. Tidak berulang |
| A16 | Form | Error validasi | Field bergetar 2 kali (x ±3 px, `dur.cepat`), pesan error fade masuk. Fokus pindah ke field error pertama |
| A17 | Toast | Muncul dan hilang | Naik 12 px + fade, hilang setelah 4 detik, bisa ditutup. Diumumkan lewat `aria-live` |
| A18 | Balik modal | Bar persen | Bar terisi dari 0 ke nilainya saat pertama terlihat (`ScrollTrigger` tidak perlu, cukup `IntersectionObserver`), angka persen dihitung naik |

## 5. Skeleton loading

Data Sewain ada di `localStorage`, jadi bacaannya instan. Skeleton tetap dipakai di tiga tempat yang memang menunggu:

1. **Foto** (katalog, terima barang, detail barang). Slot foto menampilkan skeleton sampai `<img>` memicu `load`, lalu foto muncul dengan fade 0,2 detik. Kalau `error`, tampilkan placeholder ikon kamera dengan teks "Foto belum ada".
2. **Muat awal aplikasi** (setelah masuk atau setelah reset data contoh). Tampilkan skeleton layar yang dituju selama data dimuat. Agar skeleton tidak berkedip, tampilkan **minimal 300 ms** dan **maksimal 700 ms**, hanya di muat pertama per sesi. Navigasi selanjutnya tanpa skeleton.
3. **Kompresi foto yang baru diunggah** (serahkan dan terima barang). Slot foto menampilkan skeleton dengan teks "Memproses foto…" sampai konversi WebP selesai.

### Aturan visual

- Warna dasar `--slot`, kilau `--slot-2`. Bentuk mengikuti elemen aslinya (radius dan ukurannya sama), supaya tidak ada lompatan tata letak saat konten datang (CLS 0).
- Kilau berupa gradien yang bergerak dari kiri ke kanan, 1,4 detik, `linear`, berulang. CSS saja:

```css
.skeleton { background: var(--slot); border-radius: inherit; position: relative; overflow: hidden; }
.skeleton::after {
  content: ''; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, var(--slot-2), transparent);
  animation: kilau 1.4s linear infinite;
}
@keyframes kilau { to { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) { .skeleton::after { animation: none; } }
```

- Elemen skeleton diberi `aria-hidden="true"`. Wadahnya diberi `aria-busy="true"` dan teks tersembunyi "Memuat…" untuk pembaca layar.
- Saat konten datang, skeleton diganti konten dengan fade 0,2 detik (A1 tidak diputar ulang).

### Komponen skeleton yang dibuat

| Komponen | Meniru |
|---|---|
| `SkeletonTiket` | Kartu tiket: blok foto 48×48, dua baris teks (60% dan 40%), baris aksi |
| `SkeletonBaris` | Baris "kembali nanti": blok jam mono 44×16, dua baris teks |
| `SkeletonKatalog` | Kartu katalog: foto 4:5, judul 70%, kode dan tarif |
| `SkeletonKalender` | 8 baris unit × 10 kolom, beberapa bar acak dengan lebar tetap (bukan acak setiap render) |
| `SkeletonFoto` | Slot foto dengan sudut jendela bidik |
| `SkeletonNota` | 4 baris mono dan baris total |

Setiap layar P0 punya versi skeleton yang tata letaknya sama dengan layar aslinya.

## 6. Halaman depan (ScrollTrigger)

Halaman depan (`/`) bercerita lewat gulir, jadi batas 0,5 detik dan 12 px di bagian 2 tidak berlaku di sini (tetap berlaku untuk semua layar kerja). Aturan lain tetap: hanya `transform` dan `opacity`, semua lewat `src/lib/motion/landing.ts` (`pasangLanding`), dibungkus `gsap.matchMedia()` sehingga revert membersihkan semua tween dan ScrollTrigger, dan mati total saat `prefers-reduced-motion`. ScrollTrigger dimuat dinamis hanya oleh halaman ini.

Tanpa GSAP (reduced motion, atau GSAP gagal dimuat) tata letak statis tetap utuh: catatan berserakan dengan tiket di atasnya, dan setiap langkah alur tampil bersama layarnya. Isi hero disembunyikan lewat kelas `gerak-tunda` hanya saat gerak aktif dan dilepas paling lambat 1,5 detik.

| ID | Bagian | Apa |
|---|---|---|
| L1 | Hero | Dua baris judul naik dari balik garis (stagger 0,12), teks dan tombol naik 28 px, tiket Dimas jatuh dan berputar ke -3°, label CAM-02 berayun (`ease.pegas`), cip denda dan kabar HP penyewa muncul dengan pantulan |
| L2 | Hero | Saat digulir: foto latar turun pelan dan membesar 8%, isi naik 90 px dan memudar, tiket naik lebih cepat (paralaks) |
| L3 | Masalah | Desktop: bagian disematkan 160%, lima catatan dan foto nota masuk berserakan, lalu terbang ke tengah dan mengecil menjadi satu tiket SW-1218, cap TERCATAT jatuh. HP: catatan muncul berurutan saat terlihat |
| L4 | Alur menyewakan | Desktop: bagian disematkan (kelas `pin`), empat layar berganti mengikuti gulir dengan snap ke tiap langkah, langkah aktif menyala (yang lain 45%), baris, centang, dan cap di tiap layar muncul berurutan. HP: setiap layar naik saat terlihat |
| L5 | Semua | Blok `[data-muncul]` naik 48 px + fade berkelompok (`ScrollTrigger.batch`), sekali saja |
| L6 | Fitur | Persen balik modal dihitung naik, bar terisi (A18), bar kalender dan garis bawah merah tumbuh dari kiri. Teks akhir dipulihkan saat revert |
| L7 | Pita kode | Dua baris teks mono bergeser berlawanan arah mengikuti gulir (scrub) |
| L8 | Ajakan akhir | Foto senja mengecil dari 118% ke 100% mengikuti gulir, dua baris judul naik dari balik garis |
| L9 | Dua arah | Saat bagian dua arah terlihat: kartu booking naik di HP penyewa, titik sinkron menyeberang ke HP toko, lalu kartu permintaan booking muncul dengan pantulan |

## 7. Gerak di penampil 3D (v2)

Penampil 3D tidak memakai GSAP; geraknya dihitung di loop render `src/lib/tiga/penampil.ts` dan hanya berjalan saat ada perubahan.

- Muncul: isi adegan naik 0,6 dan membesar dari 92% dalam 650 ms (ease out kubik).
- Putar otomatis pelan saat tampil, berhenti begitu pengguna menyentuh, menyeret, atau menekan tombol putar.
- "Isi tas": benda yang dipilih di chip terangkat 1,6 satuan dengan pegas ringan.
- Kontrol orbit memakai redaman (damping) supaya putaran terasa berat seperti benda sungguhan.
- `prefers-reduced-motion`: tanpa animasi muncul, tanpa putar otomatis, tanpa redaman, dan angkat benda langsung ke posisi akhir.

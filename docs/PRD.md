# Sewain · Product Requirements Document

| | |
|---|---|
| Produk | Sewain, aplikasi web meja sewa untuk toko rental kamera dan alat |
| Lomba | AXIS 2026 (GALAKSI 2026) Frontend Development Competition |
| Kategori | A · Business & Enterprise Digitalization |
| Versi | 1.0 · 9 Desember 2026 |
| Tenggat submit | 25 Desember 2026, 23.59 WIB · penjurian 26 sampai 27 Desember |
| Acuan desain | `docs/DESIGN.md`, `docs/MOTION.md`, `design/html/index.html` |

## 1. Ringkasan

Toko rental kamera kecil masih mencatat sewa di buku nota dan chat WhatsApp. Akibatnya barang kembali kurang komponen tanpa ketahuan, satu unit terpesan dobel, paket bundling bentrok dengan unit yang sedang keluar, KTP jaminan tercecer, dan pemilik tidak tahu unit mana yang sudah balik modal.

Sewain adalah meja sewa digital untuk petugas dan pemilik toko. Petugas melihat apa yang harus diurus hari ini, memilih unit dari katalog foto berdasarkan tanggal, menyerahkan barang dengan cek kelengkapan per komponen, lalu menerima barang kembali dengan foto kondisi berdampingan dan denda yang terhitung sendiri. Pemilik melihat jadwal semua unit di kalender rak dan balik modal per unit.

## 2. Kenapa Kategori A

Kategori A meminta katalog produk, pencatatan transaksi, dan pergerakan persediaan. Di Sewain:

| Syarat kategori | Di Sewain |
|---|---|
| Katalog produk | Barang per **unit** (bukan per model), lengkap dengan komponen, foto, tarif, harga beli, dan paket bundling |
| Transaksi | Tiket sewa: DP, pelunasan, denda telat, ganti komponen, nota |
| Pergerakan persediaan | Status setiap unit: di rak, dipesan, di luar, telat, servis. Setiap serah terima dan pengembalian tercatat beserta kondisi komponennya |
| Mengurangi kesalahan pencatatan | Cek ketersediaan otomatis per unit, paket sadar unit, checklist komponen wajib saat serah terima dan saat kembali |

## 3. Pengguna

**Petugas toko** (pengguna harian, kebanyakan di HP). Melayani penyewa di meja, menyerahkan dan menerima barang. Butuh layar yang cepat, jelas, dan bisa dipakai sambil memegang barang.

**Pemilik toko** (desktop dan HP). Contoh persona: Arif Setiawan, pemilik Rana Kamera di Kemanggisan, Jakarta Barat, 9 unit, buka 08.00 sampai 21.00. Butuh gambaran jadwal semua unit, uang masuk, denda, dan kapan unit balik modal.

**Penyewa** (HP, M9). Contoh persona: Dimas dan Rara Anindita, penyewa Rana Kamera. Booking dari HP, melihat kapan barang siap diambil, mendapat pengingat sebelum jam balik, dan melihat denda yang sama dengan hitungan toko. Penyewa yang tidak memakai aplikasi tetap dilayani di meja dan menerima nota lewat tautan WhatsApp.

## 4. Pembeda (nilai inovasi)

1. **Kelengkapan per komponen.** Setiap unit punya daftar komponen (bodi, baterai ×2, charger, kartu memori, strap, tas). Dicek saat keluar dan saat kembali. Komponen kurang langsung jadi tagihan ganti.
2. **Foto kondisi berdampingan.** Saat terima barang, foto waktu keluar dan foto waktu kembali tampil sebelahan, jadi goresan baru mudah dibandingkan dan dicatat.
3. **Paket bundling yang sadar unit.** Paket (misalnya Paket Vlog: Osmo + Rode + tripod) otomatis tidak tersedia kalau salah satu unit isinya sedang keluar atau sedang dipilih terpisah. Sebaliknya, unit yang tertahan oleh paket ditandai di kalender.
4. **Jaminan identitas tercatat.** KTP, KTM, atau SIM yang ditahan dicatat per tiket, dan aplikasi mengingatkan untuk mengembalikannya saat lunas.
5. **Balik modal per unit.** Pendapatan sewa setiap unit dibandingkan dengan harga belinya, jadi pemilik tahu unit mana yang paling menguntungkan dan mana yang belum.
6. **Dua arah, tanpa server** (M9). Toko dan penyewa membaca tiket yang sama. Booking, jawaban toko, serah terima, dan pengembalian langsung terlihat di sisi lain (antartab di satu browser), lengkap dengan pengingat jam balik dan berkas kalender berisi alarm. Rencananya di `docs/RENCANA-DUA-ARAH.md`.

## 5. Lingkup fitur

Prioritas: **P0** wajib untuk alur utama juri, **P1** melengkapi penilaian, **P2** kalau sempat.

| ID | Fitur | Prioritas | Layar |
|---|---|---|---|
| F01 | Masuk, daftar toko (2 langkah), keluar, dan tombol "Coba dengan data contoh" | P0 | Masuk, Daftar |
| F02 | Hari ini: kalimat ringkasan, tiket belum kembali, kembali nanti, keluar hari ini | P0 | Hari ini (HP), Meja sewa (desktop) |
| F03 | Katalog barang: pilih tanggal, filter rak, kartu foto dengan slider, pilih beberapa unit, total otomatis | P0 | Barang |
| F04 | Cek ketersediaan per unit dan paket sadar unit, dengan alasan saat tidak tersedia | P0 | Barang, Buat tiket |
| F05 | Buat tiket sewa: penyewa (cari atau baru), jaminan, jam ambil dan janji balik, DP, ringkasan biaya | P0 | Buat tiket |
| F06 | Serahkan barang: checklist komponen, foto kondisi keluar, tandai lunas atau DP | P0 | Serahkan |
| F07 | Terima barang: foto berdampingan, catat rusak, checklist komponen, hitung denda telat dan ganti komponen, nota, lunas | P0 | Terima barang |
| F08 | Kalender rak 10 hari per unit dengan status di luar, dipesan, telat, tertahan paket | P0 | Meja sewa, Jadwal |
| F09 | Kelola barang: tambah atau ubah unit, komponen, tarif, harga beli, foto, paket | P1 | Barang & komponen |
| F10 | Balik modal per unit dan ringkasan pendapatan | P1 | Modal |
| F11 | Denda & jaminan: daftar denda, jaminan yang masih ditahan | P1 | Denda & jaminan |
| F12 | Pelanggan: riwayat sewa, catatan (misalnya sering telat) | P1 | Pelanggan |
| F13 | Kirim nota atau pengingat lewat tautan `wa.me` dengan teks terisi | P1 | Tiket, Terima barang |
| F14 | Tema Sistem / Terang / Gelap | P0 | Semua |
| F15 | Servis & perawatan: unit keluar dari rak sementara | P2 | Servis |
| F16 | Pencarian global (barang, penyewa, nomor tiket) dengan pintasan `/` | P2 | Desktop |
| F17 | Reset data contoh | P0 | Pengaturan / menu akun |
| F18 | Akun penyewa: daftar dengan nomor WA, masuk, "Coba sebagai penyewa" | P0 (M9) | Masuk, Daftar penyewa |
| F19 | Booking dari penyewa: pilih toko, tanggal, barang, jam, jaminan; barang ditahan sampai dijawab | P0 (M9) | Cari barang, Ajukan booking |
| F20 | Toko menjawab booking: terima jadi tiket, tolak dengan alasan; bar "diajukan" di kalender | P0 (M9) | Hari ini, Booking, Kalender |
| F21 | Pengingat penyewa: siap diambil, 24 jam dan 2 jam sebelum balik, telat dengan denda berjalan; berkas kalender, notifikasi browser | P0 (M9) | Sewaku, Detail sewa, Kabar |
| F22 | Sinkron antartab: kabar baru dari sisi lain muncul tanpa muat ulang | P0 (M9) | Semua layar |

Di luar lingkup: pembayaran online, backend dan sinkron multi-perangkat (toko dan penyewa saling tahu di satu browser; antarperangkat lewat WhatsApp dan berkas kalender), push notification saat aplikasi tertutup, multi-cabang, integrasi WhatsApp API resmi.

## 6. Alur utama (yang didemokan ke juri)

1. **Masuk.** Juri menekan "Coba dengan data contoh" dan langsung masuk ke toko demo Rana Kamera.
2. **Hari ini.** Muncul "3 barang kembali hari ini, 1 belum datang." Tiket Dimas (Sony A6400 #2) ditandai telat 2 jam 10 menit.
3. **Terima barang Dimas.** Bandingkan foto keluar dan kembali, centang komponen. Baterai NP-FW50 hanya kembali 1 dari 2. Aplikasi menghitung telat 2 jam × Rp 15.000 = Rp 30.000 dan ganti baterai Rp 75.000. Tombol "Selesai, tagih 105.000". Nota tercap LUNAS, jaminan KTP ditandai dikembalikan, unit CAM-02 kembali ke rak.
4. **Sewa baru.** Buka Barang, pilih tanggal 10 sampai 12 Des. Unit yang bentrok pindah ke "Tidak bisa di tanggal itu" beserta alasannya. Pilih Fujifilm X-T30 #2 dan Rode Wireless GO. Paket Vlog otomatis nonaktif karena Rode sudah dipilih terpisah. Total Rp 300.000.
5. **Buat tiket.** Isi penyewa, jaminan KTM, janji balik, DP. Validasi tampil kalau nomor WA salah.
6. **Serahkan.** Checklist komponen dan foto kondisi keluar, lalu tiket berpindah ke "di luar".
7. **Desktop.** Kalender rak memperlihatkan perubahan tadi: CAM-02 kembali tersedia, CAM-04 dan AUD-01 terisi 10 sampai 12 Des. Buka Balik modal untuk melihat persentase per unit.

8. **Saling tahu saat barang kembali** (M9). Buka dua tab. Tab 1 "Coba dengan data contoh" (toko). Tab 2 `/masuk?ganti=1` lalu "Coba sebagai penyewa" (Dimas): kartu merah telat 2 j 10 m, denda Rp 30.000. Di tab 1 terima barang Dimas (alur 3). Tab 2 langsung menampilkan "SW-1207 selesai" tanpa dimuat ulang.
9. **Booking dari penyewa** (M9). Di tab 2 buka Cari barang, Rana Kamera, pilih DJI Osmo Pocket 3, Ajukan booking dengan jaminan KTP. Tab 1 langsung menampilkan "Booking baru dari Dimas (BK-0002)". Buka booking itu, Terima. Tab 2 mendapat kabar diterima, tiket SW-1218 berstatus Siap diambil, dan bisa ditambahkan ke kalender HP.

Seluruh alur harus bisa diselesaikan dari awal sampai akhir dengan data contoh, di HP maupun desktop, dan dengan keyboard saja.

## 7. Aturan bisnis

**Ketersediaan unit.** Unit tersedia untuk rentang `[mulai, selesai)` kalau tidak ada tiket aktif (dipesan, di luar, telat) atau servis yang beririsan. Unit telat dianggap tidak tersedia sampai diterima.

**Paket.** Paket tersedia kalau semua unit anggotanya tersedia dan tidak ada yang dipilih terpisah di keranjang yang sama. Saat paket dipesan, semua unit anggota ikut terpesan dan ditandai "tertahan paket" di kalender.

**Hari sewa.** Selisih tanggal kalender antara tanggal ambil dan tanggal janji balik, minimal 1 hari (ambil 7 Des, balik 9 Des = 2 hari; pilih 10 sampai 12 Des = 2 hari). Jam janji balik bebas selama sebelum jam tutup toko. Tarif paket menggantikan jumlah tarif unitnya.

**Denda telat.** Toleransi 15 menit. Setelah itu Rp 15.000 per jam penuh (2 jam 10 menit = 2 jam = Rp 30.000). Kalau telat lebih dari 12 jam, dihitung 1 hari sewa tambahan. Tarif denda bisa diubah di pengaturan toko (langkah 2 daftar: "jam buka & denda").

**Komponen.** Setiap komponen punya jumlah dan harga ganti. Komponen yang kurang saat kembali otomatis menjadi baris tagihan. Kerusakan dicatat dengan catatan dan nominal manual.

**Pembayaran.** Tiket mencatat DP. Tagihan akhir = sewa + denda + ganti komponen + kerusakan − pembayaran sebelumnya. Status: belum bayar, DP, lunas.

**Jaminan.** Jenis (KTP, KTM, SIM, lainnya) dan nama pemilik dicatat. Dikembalikan otomatis saat tiket lunas dan selesai. Jaminan yang masih ditahan tampil di Denda & jaminan.

**Balik modal.** `persen = total pendapatan sewa unit ÷ harga beli unit`. Pendapatan paket dibagi ke unit anggotanya secara proporsional terhadap tarif harian masing-masing.

**Nomor tiket.** `SW-` diikuti 4 angka berurutan per toko.

**Booking penyewa (M9).** Kode `BK-` diikuti 4 angka. Booking menunggu menahan unit (dan paket yang memuatnya) sampai dijawab; tidak dijawab sampai jam ambil berarti kedaluwarsa (dihitung, tidak disimpan). Jam ambil dan janji balik harus di jam buka toko dan jam ambil belum lewat. Toko menerima hanya kalau ketersediaan masih aman (dicek ulang dari data terbaru); hasilnya tiket berstatus dipesan dengan nomor SW berikutnya dan pelanggan dicocokkan lewat nomor WA. Menolak wajib dengan alasan. Penyewa hanya bisa membatalkan selama masih menunggu. Booking tidak dihitung di pemakaian rak, pendapatan, dan balik modal. Alasan "tidak tersedia" di sisi penyewa tidak menyebut penyewa lain, dan penyewa hanya melihat tiket serta booking miliknya.

**Pengingat (M9).** 24 jam sebelum jam ambil (tiket dipesan), 24 jam dan 2 jam sebelum janji balik, dan telat (lewat toleransi) dengan denda saat ini dari aturan denda yang sama. Kabar sewa yang selesai lebih dari 7 hari lalu tidak lagi ditampilkan.

## 8. Model data

Disimpan di `localStorage` per toko, dengan versi skema untuk migrasi. Tambahan M9 (tanpa naik versi skema): `AkunPenyewa` di kunci `sewain:akun-penyewa`, `Permintaan` (booking) di `sewain:permintaan:<tokoId>`, id kabar yang sudah dilihat di `sewain:dilihat:<akunId>`, dan `Tiket.permintaanId` opsional. Rinciannya di `docs/RENCANA-DUA-ARAH.md` bagian 4.

```ts
type ID = string;
type Rupiah = number;          // integer, tanpa desimal
type ISODateTime = string;

interface Toko { id: ID; nama: string; area: string; kategori: ('kamera'|'camping'|'kostum'|'lainnya')[];
  pemilik: string; wa: string; jamBuka: string; jamTutup: string;
  dendaPerJam: Rupiah; toleransiMenit: number; }

interface Akun { id: ID; tokoId: ID; nama: string; login: string /* email atau WA */; peran: 'pemilik'|'petugas'; }

interface Komponen { id: ID; nama: string; jumlah: number; hargaGanti: Rupiah; }

interface Unit { id: ID; kode: string /* CAM-02 */; nama: string; rak: 'kamera'|'lensa'|'audio-gimbal'|'paket'|string;
  tarifHarian: Rupiah; hargaBeli: Rupiah; tanggalBeli: string; komponen: Komponen[]; foto: string[];
  status: 'aktif'|'servis'|'nonaktif'; }

interface Paket { id: ID; kode: string /* PKT-01 */; nama: string; unitIds: ID[]; tarifHarian: Rupiah; foto: string[]; }

interface Pelanggan { id: ID; nama: string; wa: string; catatan?: string; }

interface Jaminan { jenis: 'KTP'|'KTM'|'SIM'|'lainnya'; atasNama: string; dikembalikanPada?: ISODateTime; }

interface CekKomponen { komponenId: ID; jumlahAda: number; }
interface Kondisi { foto: string[]; catatan?: string; komponen: CekKomponen[]; dicatatPada: ISODateTime; olehAkunId: ID; }

interface BarisTagihan { jenis: 'sewa'|'telat'|'ganti'|'rusak'|'diskon'; label: string; jumlah: Rupiah; }

interface Tiket { id: ID; nomor: string /* SW-1207 */; pelangganId: ID;
  item: { unitId?: ID; paketId?: ID }[];
  ambil: ISODateTime; janjiBalik: ISODateTime;
  status: 'dipesan'|'di-luar'|'selesai'|'batal';
  jaminan: Jaminan; kondisiKeluar?: Kondisi; kondisiKembali?: Kondisi; kembaliPada?: ISODateTime;
  tagihan: BarisTagihan[]; pembayaran: { jumlah: Rupiah; pada: ISODateTime; metode: 'tunai'|'transfer'|'qris' }[]; }

interface Servis { id: ID; unitId: ID; mulai: string; selesai?: string; catatan: string; biaya?: Rupiah; }
```

Status "telat" tidak disimpan, tetapi dihitung: `status === 'di-luar' && sekarang > janjiBalik + toleransi`.

## 9. Data contoh

Toko **Rana Kamera**, Kemanggisan, Jakarta Barat, buka 08.00 sampai 21.00, pemilik Arif Setiawan. Seluruh data contoh dibuat **relatif terhadap hari ini**, dan mode contoh memakai jam demo **18.55**, supaya skenario telat selalu sama kapan pun juri membuka aplikasi. Di mode contoh, tampilkan penanda kecil "Data contoh · jam 18.55".

| Kode | Unit | Tarif/hari | Balik modal |
|---|---|---|---|
| CAM-01 | Sony A6400 #1 | 85.000 | 71% |
| CAM-02 | Sony A6400 #2 | 85.000 | 84% |
| CAM-03 | Fujifilm X-T30 #1 | 90.000 | 62% |
| CAM-04 | Fujifilm X-T30 #2 | 90.000 | 38% |
| LNS-01 | Sigma 30mm f1.4 | 45.000 | 55% |
| LNS-02 | Lensa 50mm f1.8 | 30.000 | 91% |
| GMB-01 | DJI Osmo Pocket 3 | 120.000 | 47% |
| AUD-01 | Rode Wireless GO | 60.000 | 22% |
| PKT-01 | Paket Vlog (Osmo Pocket 3 + Rode Wireless GO + tripod) | 230.000 | dibagi ke unit |

Tiket (H = hari ini):

| Tiket | Penyewa | Barang | Waktu | Status | Catatan |
|---|---|---|---|---|---|
| SW-1207 | Dimas | CAM-02 | keluar H-2 10.02, janji H 16.45 | di luar, telat | KTP. 6 komponen: bodi kamera, baterai NP-FW50 ×2 (ganti 75.000/buah), charger baterai, SanDisk 64 GB, strap, tas Lowepro hitam. Sewa 2 × 85.000 lunas di depan. Saat kembali baterai 1/2 |
| SW-1208 | Mbak Salsa | CAM-03 | janji H 19.30 | di luar | KTM, 5 komponen |
| SW-1209 | Teguh | GMB-01 | janji H 20.15 | di luar | KTP, 4 komponen. Membuat PKT-01 tertahan hari ini |
| SW-1210 | Rizky | CAM-01 + LNS-01 | sampai H+3 pagi | di luar | |
| SW-1211 | Ayu | LNS-02 | ambil H 19.00, 2 hari | dipesan | DP 30.000 |
| SW-1212 | Kevin | CAM-03 | H+2 sampai H+5 | dipesan | |
| SW-1213 | Bayu | CAM-02 | H+3 sampai H+5 | dipesan | |
| SW-1214 | Nadia | CAM-01 | H+5 sampai H+8 | dipesan | |
| SW-1215 | Nadia | PKT-01 | H+7 sampai H+8 | dipesan | |
| SW-1216 | Studio Lumen | CAM-04 | H+6 sampai H+9 | dipesan | |
| SW-1217 | Fajar | LNS-02 | H+9 | dipesan | |

Cek hasil: di Hari ini tampil "3 barang kembali hari ini, 1 belum datang". Di Barang untuk H+1 sampai H+3, yang tersedia adalah CAM-04, AUD-01, GMB-01, dan PKT-01.

Tambahan M9: pelanggan Rara Anindita (WA 0813 9000 1234) dengan satu riwayat sewa CAM-04 minggu ini, dan booking BK-0001 milik Rara (LNS-01, H+4 10.00 sampai H+5 17.00, KTM, menunggu). Akun penyewa contoh: Dimas (`0812 9876 5432`) dan Rara (`0813 9000 1234`); kata sandinya tidak ditulis di repo (hanya hash SHA-256 di seed) dan dikirim ke juri lewat kanal resmi. Angka di atas tidak berubah.

## 10. Kebutuhan non-fungsional

- **Responsif** dari 360 sampai 1440 px dan lebih lebar (lihat DESIGN.md bagian 8).
- **Aksesibilitas:** navigasi keyboard penuh dan fokus terlihat (syarat lomba nomor 6), kontras WCAG AA, label form, `aria-live` untuk umpan balik.
- **Validasi form:** pesan jelas per field dan ringkasan di atas form kalau submit gagal (syarat lomba nomor 7).
- **Data:** `localStorage` dengan versi skema. Ada tombol reset data contoh. Kalau penyimpanan gagal, tampilkan pesan, jangan diam.
- **Akun:** autentikasi hanya simulasi di browser (tanpa server). Kata sandi disimpan sebagai hash SHA-256 lewat Web Crypto, dengan catatan di README bahwa ini demo.
- **Performa:** Lighthouse mobile ≥ 90 untuk Performance dan Accessibility, CLS di bawah 0,05. Foto contoh WebP maksimal 120 KB dengan versi 480 px untuk `srcset`.
- **Gerak dan muat:** animasi mengikuti `docs/MOTION.md` dan mati saat `prefers-reduced-motion`. Skeleton untuk foto, muat awal, dan proses foto unggahan.
- **Foto contoh:** hanya dari sumber berlisensi bebas di `design/foto-manifest.json`, dengan kredit di halaman Tentang dan README.
- **Lisensi:** hanya pustaka dan aset open source yang sah, dicatat di README bagian 11.
- **Bahasa:** Indonesia. Format angka dan tanggal `id-ID`, zona waktu Asia/Jakarta.

## 11. Teknologi

| Lapisan | Pilihan |
|---|---|
| Framework | SvelteKit 2 + Svelte 5 (runes) + TypeScript, `adapter-static` (SPA, fallback `index.html`) |
| Gaya | Tailwind CSS v4 dengan token dari `design/tokens.css` |
| Ikon | Lucide (`@lucide/svelte`) |
| Animasi | GSAP 3 + Flip, dibungkus di `src/lib/motion/` (lihat MOTION.md soal lisensi) |
| Foto | Foto contoh berlisensi bebas (Unsplash, Pexels, Pixabay, Wikimedia), diproses dengan `sharp` ke WebP |
| Font | `@fontsource-variable/plus-jakarta-sans`, `@fontsource/geist-mono` |
| Data | JSON seed + `localStorage` |
| Tes | Vitest untuk aturan bisnis, Playwright untuk alur utama dan axe untuk aksesibilitas |
| Hosting | Vercel (atau Netlify), URL publik |

## 12. Luaran lomba

1. Website online dan bisa dibuka juri tanpa hambatan selama 26 sampai 27 Desember.
2. Repo GitHub publik berbasis `axis-competition/submission-template`, dengan README berisi 11 bagian template: ringkasan, kategori, tabel fitur, teknologi, alur pengguna, cara menjalankan, tabel uji fungsional, tautan, akun demo (lewat kanal resmi, bukan di README), tim, lisensi dan atribusi.
3. Video demo maksimal 3 menit: masalah, solusi, simulasi alur nomor 6, manfaat. Unggah ke YouTube (unlisted) atau Drive (publik).
4. PDF ringkasan tepat 3 sampai 5 halaman: identitas tim, masalah, target pengguna, alur, rancangan layar, teknologi, tangkapan layar.

## 13. Kriteria berhasil (dipetakan ke penilaian)

| Aspek (bobot) | Bukti di Sewain |
|---|---|
| Fungsionalitas & Implementasi (35%) | Alur nomor 6 berjalan penuh, validasi lengkap, kode rapi dan teruji |
| Analisis & Perancangan (30%) | PRD ini, alur yang berangkat dari kerja meja sewa nyata, tabel uji di README |
| UI/UX & Responsivitas (20%) | Bahasa visual konsisten, HP dan desktop dirancang terpisah, tema gelap, animasi yang menjelaskan status, skeleton tanpa lompatan tata letak |
| Inovasi & Kelayakan (15%) | Enam pembeda di bagian 4 (termasuk dua arah toko dan penyewa), langsung bisa dipakai toko kecil tanpa server |

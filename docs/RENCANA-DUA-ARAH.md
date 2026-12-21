# Sewain · Rencana Dua Arah (Toko dan Penyewa)

Dibuat 21 Des 2026. Tujuan: penyewa ikut memakai Sewain untuk booking dan menerima pengingat pengembalian, sementara toko melihat permintaan dan status dari sisi penyewa. Keduanya membaca tiket yang sama, jadi saling tahu tanpa perlu saling bertanya lewat chat. Task-nya ada di `docs/TASKS.md` bagian M9.

## 1. Batasan yang tetap

- **Tetap tanpa backend.** Lomba ini kompetisi frontend dan PRD bagian 10 menetapkan autentikasi hanya simulasi di browser. Data tetap di `localStorage`.
- **Akibatnya, "saling tahu" berlaku di browser yang sama.** Tab toko dan tab penyewa (atau dua jendela) langsung sinkron lewat event `storage`. Antarperangkat tetap lewat tautan WhatsApp (sudah ada, F13) dan berkas kalender. Sinkron antarperangkat sungguhan butuh server; itu dicatat sebagai pengembangan lanjutan di README, bukan dikerjakan sekarang.
- **Alur juri 1 sampai 7 dan angka data contoh (PRD bagian 9) tidak berubah.** Fitur baru masuk sebagai alur 8 dan 9.
- **PRD perlu diubah.** Bagian 3 menulis "Penyewa tidak memakai aplikasi" dan bagian 5 menaruh "aplikasi untuk penyewa" di luar lingkup. Keduanya diganti. "Sinkron multi-perangkat" tetap di luar lingkup.

## 2. Alur dua arah

| Tahap | Yang dilihat penyewa | Yang dilihat toko | Pemicu |
|---|---|---|---|
| Booking diajukan | "Menunggu konfirmasi Rana Kamera", kode BK-0002 | Seksi "Permintaan booking (1)" di Hari ini, lencana di navigasi | Penyewa |
| Diterima | "Diterima. Tiket SW-1219, ambil Kam 10.00, bawa KTM", tombol Tambah ke kalender | Tiket berstatus dipesan, bar di kalender rak | Toko |
| Ditolak | Alasan dari toko, ajakan memilih tanggal lain | Masuk arsip permintaan | Toko |
| Dibatalkan | Permintaan hilang dari daftar aktif | Unit lepas lagi | Penyewa (hanya saat menunggu) |
| Diambil | "Di tanganmu sampai Sab 17.00", hitung mundur, daftar komponen yang harus kembali | Tiket di luar | Toko (Serahkan) |
| Menjelang balik | Pengingat 1 hari dan 2 jam sebelum janji balik | "Kembali nanti" dan tombol Ingatkan lewat WA | Dihitung dari jam |
| Telat | Kartu merah: telat 2 j 10 m, denda saat ini Rp 30.000, naik Rp 15.000 per jam penuh | Tiket merah di Hari ini | Dihitung dari jam |
| Kembali | Nota, cap LUNAS, jaminan dikembalikan | Terima barang | Toko |

Kedua sisi memakai fungsi domain yang sama (`statusTiket`, `hitungDendaTelat`, `cekUnit`), jadi angka di HP penyewa selalu sama dengan angka di meja toko.

## 3. Pengingat

**Aturan** (fungsi murni `pengingatTiket(tiket, sekarang, aturan, tarifHarian)`, dengan unit test):
- 24 jam sebelum jam ambil: "Besok ambil Fujifilm X-T30 #2 di Rana Kamera jam 10.00. Bawa KTM."
- 24 jam dan 2 jam sebelum janji balik: "Kembalikan sebelum Sab 17.00. Cek: baterai 2, charger, kartu SD, strap." Daftar komponen diambil dari kondisi keluar, jadi pengingat sekaligus menjadi checklist pengembalian.
- Lewat toleransi: telat, denda berjalan, dan tombol Chat toko.
- Setelah lunas: nota dan pemberitahuan jaminan dikembalikan.

**Saluran tanpa server:**
1. **Di aplikasi:** kartu pengingat di beranda penyewa, kotak Kabar dengan titik belum dibaca, diumumkan lewat `aria-live`.
2. **Antartab:** event `storage` memicu toast "Permintaan baru dari Rara" di tab toko, atau "Booking diterima" di tab penyewa.
3. **Kalender HP:** tombol Tambah ke kalender mengunduh berkas `.ics` dengan alarm (`VALARM`) 1 hari sebelum ambil dan 2 jam sebelum janji balik. Alarmnya berbunyi lewat Google Calendar atau Kalender iOS walaupun Sewain tertutup.
4. **WhatsApp:** toko menekan Ingatkan (tautan `wa.me` berisi teks, sudah ada di F13); penyewa menekan Chat toko.
5. **Opsional:** Notification API saat tab terbuka (izin diminta lewat tombol, bukan otomatis).

Push notification saat aplikasi tertutup tidak mungkin tanpa server. Ini ditulis terus terang di README.

## 4. Model data

```ts
type Akun = AkunToko | AkunPenyewa;
interface AkunToko { id: ID; tokoId: ID; nama: string; login: string; peran: 'pemilik' | 'petugas'; sandiHash: string; }
interface AkunPenyewa { id: ID; nama: string; login: string; wa: string; peran: 'penyewa'; sandiHash: string; }

// Kunci terpisah: sewain:permintaan:<tokoId>
interface Permintaan {
  id: ID; kode: string /* BK-0001 */; tokoId: ID; akunPenyewaId: ID; nama: string; wa: string;
  item: { unitId?: ID; paketId?: ID }[]; ambil: ISODateTime; janjiBalik: ISODateTime;
  jaminan: JenisJaminan; catatan?: string;
  status: 'menunggu' | 'diterima' | 'ditolak' | 'dibatalkan';
  alasanTolak?: string; tiketId?: ID; dibuatPada: ISODateTime; ditanggapiPada?: ISODateTime;
}

interface Tiket { /* ...seperti sekarang */ permintaanId?: ID; } // asal dari aplikasi penyewa
// sewain:dilihat:<akunId> = waktu terakhir Kabar dibuka (untuk titik belum dibaca)
```

- Status `kedaluwarsa` tidak disimpan tetapi dihitung (menunggu dan jam ambil sudah lewat), sama seperti `telat`.
- Tidak perlu migrasi: `DataToko` tidak berubah bentuk (`permintaanId` opsional) dan akun lama sudah cocok dengan `AkunToko`, jadi `VERSI_SKEMA` tetap 1.
- **Kenapa permintaan disimpan di kunci terpisah:** penyewa tidak pernah menulis `sewain:toko:<id>`. Data toko hanya ditulis tab toko, jadi peluang dua tab saling menimpa jauh lebih kecil.

## 5. Aturan bisnis baru (di `src/lib/domain/`, wajib unit test)

- **Permintaan menahan unit.** `cekUnit` dan `cekPaket` mendapat alasan baru `{ jenis: 'diajukan' }`, berlaku sampai permintaan ditanggapi atau kedaluwarsa.
- **Terima.** Ketersediaan dicek ulang tanpa menghitung permintaan itu sendiri. Kalau bentrok, tombol Terima nonaktif dan alasannya tampil. Kalau diterima, terbentuk tiket baru berstatus `dipesan` dengan nomor SW berikutnya. Pelanggan dicocokkan lewat nomor WA dan dibuat baru kalau belum ada.
- **Tolak** wajib menyertakan alasan: pilihan cepat ("Unit sedang servis", "Tanggal penuh", "Data jaminan kurang") atau teks bebas.
- **Batal oleh penyewa** hanya saat status masih menunggu. Setelah diterima, pembatalan lewat chat toko.
- **Privasi.** Alasan tidak tersedia yang tampil di sisi penyewa tidak menyebut nama penyewa lain ("Sudah dipesan sampai 12 Des"). Penyewa hanya melihat tiket dan permintaan miliknya.
- **Permintaan tidak dihitung** di pemakaian rak, pendapatan, dan balik modal.
- **Kabar** (pemberitahuan) diturunkan dari data lewat fungsi murni `kabarPenyewa` dan `kabarToko`, bukan disimpan sebagai log terpisah.

## 6. Layar

**Penyewa** (rute baru di bawah `/sewa`, navigasi bawah 3 menu: Sewaku, Cari barang, Kabar):
- `/sewa` **Sewaku:** sewa aktif dengan hitung mundur dan kartu pengingat, permintaan yang menunggu, riwayat.
- `/sewa/toko/[id]` **Cari barang:** katalog toko yang hanya bisa dibaca, memakai `KartuKatalog` dan pemilih tanggal yang sama, lalu form booking (jaminan, jam ambil, janji balik, catatan) dengan validasi saat blur dan submit.
- `/sewa/[kode]` **Detail:** garis waktu (Diajukan, Diterima, Diambil, Kembali), komponen yang harus kembali, Tambah ke kalender, Chat toko, Batalkan.
- `/sewa/kabar` **Kabar:** daftar pemberitahuan dengan tanda belum dibaca.
- **Daftar penyewa:** pilihan "Saya penyewa" di `/daftar`, satu langkah (nama, nomor WA, kata sandi).

**Toko:**
- **Hari ini / Meja sewa:** seksi "Permintaan booking (n)" di atas daftar tiket. Kalimat pembuka tidak berubah.
- `/permintaan/[kode]`: detail, Terima atau Tolak, cek bentrok.
- **Kalender rak:** bar jenis kelima "diajukan" (garis titik, bukan oranye) beserta legendanya.
- **Detail tiket:** label "Dari aplikasi penyewa" (P0) dan "Pengingat dilihat Dimas 17.20" (P1).
- Lencana jumlah permintaan di navigasi bawah dan sidebar.

**Masuk dan halaman depan:**
- Satu form masuk untuk dua peran, lalu diarahkan sesuai peran (`/hari-ini` atau `/sewa`).
- Tombol "Coba dengan data contoh" tetap masuk sebagai toko. Ditambah tombol "Coba sebagai penyewa".
- Halaman depan mendapat bagian "Dua arah": dua ponsel berdampingan, booking di satu sisi muncul di sisi lain saat digulir. Hero dan alur 4 langkah tetap.

## 7. Sinkron antartab

- **Sesi per tab.** `sessionStorage` dibaca lebih dulu daripada `localStorage`, jadi tab toko dan tab penyewa bisa hidup bersamaan dalam satu browser. Saat ini urutannya terbalik.
- **Dengar perubahan.** Store mendengar event `storage` untuk `sewain:toko:*` dan `sewain:permintaan:*`, memuat ulang data, lalu menampilkan kabar baru sebagai toast.
- **Baca, ubah, simpan.** `toko.ubah()` saat ini menulis salinan data di memori secara utuh, sehingga tab yang datanya basi bisa menimpa perubahan tab lain. Diganti menjadi: baca data terbaru dari penyimpanan, terapkan perubahan, baru simpan. Berlaku juga untuk permintaan.
- **Data contoh tidak direset.** "Coba sebagai penyewa" tidak mengisi ulang data contoh kalau sudah ada, supaya perubahan di tab toko tidak hilang.
- **Tab kedua.** Tab baru mewarisi sesi yang diingat (biasanya toko), jadi halaman Masuk menerima `?ganti=1` supaya tab itu bisa masuk sebagai penyewa. Menu akun toko punya tombol "Buka tab untuk penyewa" ke alamat itu.
- **Kabar hanya yang baru.** Sewa yang selesai lebih dari 7 hari lalu tidak lagi menjadi kabar (`KABAR_HARI`), cukup di riwayat.

## 8. Akun contoh

| Peran | Nama | Masuk dengan | Yang langsung terlihat |
|---|---|---|---|
| Pemilik toko | Arif Setiawan, Rana Kamera | `demo@ranakamera.id` (sudah ada) | Semua data contoh seperti sekarang, ditambah 1 permintaan booking dari Rara |
| Penyewa | Dimas | `0812 9876 5432` (nomor WA Dimas di data contoh) | SW-1207 telat 2 j 10 m, kartu merah dengan denda berjalan Rp 30.000 dan daftar komponen yang harus kembali |
| Penyewa | Rara Anindita | `0813 9000 1234` | BK-0001 menunggu konfirmasi, 1 riwayat sewa yang sudah selesai |

- Kata sandi akun penyewa tidak ditulis di repo (panduan lomba melarang kata sandi akun demo di repositori publik); seed hanya menyimpan hash SHA-256. Kata sandi dikirim ke juri lewat kanal resmi bersama akun toko (T37). Tes e2e yang memakainya membaca `SEWAIN_SANDI_PENYEWA`.
- **Data contoh baru:** pelanggan Rara Anindita dan satu riwayat sewanya yang selesai, serta BK-0001 milik Rara untuk unit dan tanggal yang tidak dipakai alur juri (misalnya LNS-01 Sigma 30mm, akhir pekan berikutnya). Ringkasan Hari ini, pemakaian rak 68%, dan balik modal per unit tidak berubah; tes seed menjaga ini.
- Jam demo 18.55 berlaku juga di sisi penyewa, jadi skenario telat Dimas selalu sama.

## 9. Alur juri tambahan (masuk ke PRD bagian 6)

8. **Saling tahu saat barang kembali.** Buka dua tab. Tab 1: "Coba dengan data contoh" (toko). Tab 2: "Coba sebagai penyewa" (Dimas). Tab 2 menampilkan kartu merah: telat 2 j 10 m, denda Rp 30.000. Di tab 1 terima barang Dimas (alur 3). Tab 2 langsung berubah: LUNAS Rp 105.000, KTP dikembalikan.
9. **Booking dari penyewa.** Di tab 2 buka Cari barang, pilih DJI Osmo Pocket 3 untuk akhir pekan, isi jaminan dan janji balik, lalu ajukan. Tab 1 langsung menampilkan "Permintaan booking (2)". Terima. Tab 2 menampilkan tiket baru yang diterima beserta tombol Tambah ke kalender.

Keduanya harus bisa diselesaikan dengan keyboard saja, di HP maupun desktop.

## 10. Urutan kerja

Tenggat submit 25 Des 23.59 WIB (4 hari lagi). Video demo dan PDF ringkasan harus dibuat ulang karena isi aplikasi berubah.

| Hari | Pekerjaan |
|---|---|
| 22 Des | P01 sampai P03: domain, data, sesi, dan sinkron, semuanya dengan unit test |
| 23 Des | P04 sampai P06: layar penyewa, sisi toko, pengingat |
| 24 Des | P07 sampai P09: halaman depan, e2e dua tab dan axe, dokumen, PDF dan video |
| 25 Des | Cadangan, pemeriksaan akhir (T37), submit (T38) |

Kalau waktu kurang, yang dipotong lebih dulu: Notification API, tanda "pengingat dilihat" di tiket, bagian Dua arah di halaman depan, lalu katalog banyak toko (cukup Rana Kamera).

## 11. Selesai artinya

`pnpm check`, `pnpm test`, `pnpm build`, dan `pnpm test:e2e` lulus. Alur juri 1 sampai 7 tetap sama dan alur 8 sampai 9 berjalan di dua tab. Axe bersih di rute baru untuk empat gaya × dua mode, dan layar baru dicek di lebar 390 dan 1440. README menjelaskan batas sinkron (satu browser) dengan terus terang.

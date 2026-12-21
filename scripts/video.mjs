// T35: rekam video demo (maksimal 3 menit) dengan teks keterangan di layar.
// Pakai: node scripts/video.mjs [baseURL] [folder-keluar]
// Hasil .webm tanpa suara; narasi bisa ditambahkan di editor video sebelum diunggah.
import { chromium } from '@playwright/test';
import { mkdirSync, renameSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = process.argv[2] ?? 'https://sewain.benditandayusaputra.io';
const OUT = resolve(process.argv[3] ?? '../luaran');
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({
	viewport: { width: 1280, height: 720 },
	recordVideo: { dir: OUT, size: { width: 1280, height: 720 } },
	locale: 'id-ID',
	timezoneId: 'Asia/Jakarta'
});
const p = await ctx.newPage();
const tunggu = (ms) => p.waitForTimeout(ms);
const mulai = Date.now();

/** Kartu judul layar penuh, atau keterangan kecil di bawah saat aplikasi berjalan. */
async function kartu(judul, isi, ms = 5000) {
	await p.evaluate(
		([j, i]) => {
			const el = document.createElement('div');
			el.id = '__kartu';
			el.style.cssText =
				'position:fixed;inset:0;z-index:99999;background:#ECE7DC;color:#1B1A18;display:flex;flex-direction:column;justify-content:center;padding:0 120px;font-family:"Instrument Sans Variable",system-ui,sans-serif';
			el.innerHTML = `<div style="font:600 14px 'Geist Mono',monospace;letter-spacing:.12em;color:#C2410C;margin-bottom:12px">SEWAIN · AXIS 2026</div><div style="font-size:54px;font-weight:800;letter-spacing:-.03em;line-height:1.1;max-width:900px">${j}</div><div style="font-size:24px;line-height:1.5;color:#3B3934;margin-top:20px;max-width:900px">${i}</div>`;
			document.body.appendChild(el);
		},
		[judul, isi]
	);
	await tunggu(ms);
	await p.evaluate(() => document.getElementById('__kartu')?.remove());
}
async function ket(teks) {
	await p.evaluate((t) => {
		let el = document.getElementById('__ket');
		if (!el) {
			el = document.createElement('div');
			el.id = '__ket';
			el.style.cssText =
				'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99998;background:rgba(27,26,24,.92);color:#fff;font:600 20px "Instrument Sans Variable",system-ui,sans-serif;padding:12px 22px;border-radius:10px;max-width:1000px;text-align:center;pointer-events:none';
			document.body.appendChild(el);
		}
		el.textContent = t;
	}, teks);
}

await p.goto(`${BASE}/masuk`);
await tunggu(800);
await kartu(
	'Masalah',
	'Toko rental kamera mencatat sewa di buku nota dan WhatsApp. Barang kembali kurang komponen tanpa ketahuan, unit terpesan dobel, paket bentrok, KTP jaminan tercecer, dan pemilik tidak tahu unit mana yang sudah balik modal.',
	8000
);
await kartu(
	'Solusi: Sewain',
	'Meja sewa digital per unit yang menghubungkan toko dan penyewa: jadwal, cek kelengkapan per komponen, foto kondisi berdampingan, denda yang terhitung sendiri, balik modal, plus booking dan pengingat jam balik untuk penyewa. Berjalan di browser, tanpa server.',
	8000
);

// 1. Masuk
await ket('1. Masuk dengan data contoh: toko demo Rana Kamera, jam demo 18.55');
await tunggu(2500);
await p.getByRole('button', { name: /Coba dengan data contoh/ }).click();
await p.waitForURL(/hari-ini/);
await tunggu(2500);
// 2. Hari ini
await ket('2. Meja sewa: 3 barang kembali hari ini, 1 belum datang. Dimas telat 2 jam 10 menit');
await tunggu(5000);
await ket('Kalender rak 10 hari: di luar, dipesan, belum kembali (merah), dan paket yang tertahan');
await tunggu(4000);
// 3. Terima barang Dimas
await p
	.locator('[data-tiket="SW-1207"]:visible')
	.getByRole('link', { name: /^Terima/ })
	.click();
await p.waitForURL(/terima/);
await ket('3. Terima barang: foto saat keluar dan saat kembali berdampingan');
await tunggu(4500);
await p.getByRole('button', { name: 'Sudah ada' }).click();
await ket('Baterai NP-FW50 hanya kembali 1 dari 2: tandai kurang');
await p.getByRole('button', { name: 'Kurang Baterai NP-FW50' }).scrollIntoViewIfNeeded();
await tunggu(1500);
await p.getByRole('button', { name: 'Kurang Baterai NP-FW50' }).click();
await tunggu(2000);
await p.getByRole('button', { name: 'Sisanya ada' }).click();
await p.getByRole('region', { name: 'Nota' }).scrollIntoViewIfNeeded();
await ket('Nota terhitung sendiri: telat 2 jam × Rp 15.000 + ganti baterai Rp 75.000 = Rp 105.000');
await tunggu(5000);
await p.getByRole('button', { name: /Selesai, tagih 105.000/ }).click();
await ket('Cap LUNAS, KTP Dimas dikembalikan, CAM-02 kembali ke rak');
await tunggu(5000);
// 4. Sewa baru
await p.goto(`${BASE}/barang`);
await ket(
	'4. Sewa baru 10 sampai 12 Des: unit yang bentrok pindah ke "Tidak bisa di tanggal itu" dengan alasannya'
);
await tunggu(5500);
await p.getByRole('button', { name: /^Fujifilm X-T30 #2/ }).click();
await tunggu(1200);
await p.getByRole('button', { name: /^Rode Wireless GO/ }).click();
await ket(
	'Pilih X-T30 #2 dan Rode: Paket Vlog otomatis nonaktif karena Rode dipilih terpisah. Total Rp 300.000'
);
await tunggu(5500);
// 5. Buat tiket
await p.getByRole('link', { name: /Buat tiket/ }).click();
await p.waitForURL(/tiket\/baru/);
await ket('5. Buat tiket: penyewa baru, jaminan KTM, janji balik, DP');
await p.getByRole('button', { name: 'Penyewa baru' }).click();
await p.getByLabel('Nama penyewa').pressSequentially('Nabila Rahma', { delay: 60 });
await p.getByLabel('Nomor WA penyewa').pressSequentially('812 3456', { delay: 80 });
await p.getByText('KTM', { exact: true }).click();
await p.getByLabel('DP (boleh kosong)').pressSequentially('100000', { delay: 60 });
await p.getByRole('button', { name: /Simpan tiket/ }).click();
await ket('Nomor WA salah ditolak dengan pesan cara memperbaikinya');
await tunggu(4000);
await p.getByLabel('Nomor WA penyewa').fill('');
await p.getByLabel('Nomor WA penyewa').pressSequentially('0812 1111 2222', { delay: 60 });
await p.getByRole('button', { name: /Simpan tiket/ }).click();
await p.waitForURL(/SW-1218/);
await ket('Tiket SW-1218 tersimpan');
await tunggu(3000);
// 6. Serahkan
await p.getByRole('link', { name: 'Serahkan barang' }).click();
await p.waitForURL(/serahkan/);
await ket('6. Serahkan: centang komponen yang dibawa dan ambil foto kondisi keluar');
await tunggu(2500);
await p.getByRole('button', { name: 'Centang semua' }).click();
await tunggu(1500);
await p.getByRole('button', { name: 'Pakai foto contoh' }).click();
await tunggu(2000);
await p.getByRole('button', { name: /^Serahkan barang/ }).click();
await p.waitForURL(/tiket\/SW-1218/);
await ket('Status berubah: di luar');
await tunggu(3500);
// 7. Kalender dan balik modal
await p.goto(`${BASE}/kalender`);
await ket('7. Kalender rak: CAM-02 kembali kosong, CAM-04 dan AUD-01 terisi 10 sampai 12 Des');
await tunggu(5000);
await p.goto(`${BASE}/modal`);
await ket('Balik modal: pendapatan sewa tiap unit dibanding harga belinya');
await tunggu(4500);
// 8. Dua arah: Dimas booking dari tab lain (tidak direkam), meja sewa langsung tahu.
await p.goto(`${BASE}/hari-ini`);
await ket('8. Dua arah: Dimas membuka Sewain di HP-nya (di sini: tab lain di browser yang sama)');
await tunggu(3000);
const p2 = await ctx.newPage();
await p2.goto(`${BASE}/masuk?ganti=1`);
await p2.getByRole('button', { name: /Coba sebagai penyewa/ }).click();
await p2.waitForURL(/\/sewa$/);
await p2.goto(`${BASE}/sewa/toko/t-rana`);
await p2.getByRole('button', { name: /^DJI Osmo Pocket 3/ }).click();
await p2.getByRole('link', { name: /Ajukan booking/ }).click();
await p2.getByText('KTP', { exact: true }).click();
await p2.getByRole('button', { name: 'Kirim booking' }).click();
await p2.waitForURL(/BK-0002/);
await p.bringToFront();
await ket('Dimas mengajukan booking Osmo Pocket 3: meja sewa langsung mendapat kabar, tanpa dimuat ulang');
await tunggu(5500);
await p
	.getByRole('link', { name: /booking BK-0002/ })
	.first()
	.click();
await p.waitForURL(/permintaan\/BK-0002/);
await ket('Tinjau BK-0002: Dimas pelanggan lama yang pernah telat. Terima, jadi tiket');
await tunggu(4500);
await p.getByRole('button', { name: 'Terima, jadikan tiket' }).click();
await p.waitForURL(/tiket\/SW-1219/);
await ket('Tiket SW-1219 lahir dari booking. Kabarnya langsung masuk ke HP Dimas');
await tunggu(3500);
// 9. Sisi penyewa
await p.goto(`${BASE}/masuk?ganti=1`);
await p.getByRole('button', { name: /Coba sebagai penyewa/ }).click();
await p.waitForURL(/\/sewa$/);
await ket('9. Sisi Dimas: pengingat ambil besok, SW-1207 yang tadi diterima toko sudah selesai');
await tunggu(5000);
await p.goto(`${BASE}/sewa/SW-1219`);
await ket(
	'Detail sewa: garis waktu, yang harus kembali, Tambah ke kalender HP dengan alarm 1 hari dan 2 jam'
);
await tunggu(5000);
// HP
await p.setViewportSize({ width: 420, height: 720 });
await p.goto(`${BASE}/sewa`);
await ket('Tampilan HP dirancang terpisah, tema gelap ikut sistem');
await p.emulateMedia({ colorScheme: 'dark' });
await tunggu(5000);
await p.setViewportSize({ width: 1280, height: 720 });
await p.evaluate(() => document.getElementById('__ket')?.remove());
await kartu(
	'Manfaat',
	'Tidak ada lagi komponen hilang tanpa tagihan, unit dan paket tidak terpesan dobel, denda dan jaminan tercatat rapi, dan pemilik tahu unit mana yang paling menguntungkan. Penyewa tahu kapan harus mengembalikan. Bisa dipakai dengan keyboard dan pembaca layar.',
	8000
);
await kartu(
	'Coba sekarang',
	'sewain.benditandayusaputra.io · "Coba dengan data contoh" atau "Coba sebagai penyewa"',
	4000
);

const video = p.video();
const videoTab2 = p2.video();
console.log('Durasi kira-kira:', Math.round((Date.now() - mulai) / 1000), 'detik');
await ctx.close();
await browser.close();
const asal = await video.path();
const tujuan = resolve(OUT, 'sewain-demo.webm');
renameSync(asal, tujuan);
// Rekaman tab penyewa (pembantu, tidak dipakai) dibuang.
unlinkSync(await videoTab2.path());
console.log('Video:', tujuan);

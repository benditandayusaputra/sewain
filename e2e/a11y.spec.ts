// T29 + D11: axe di semua rute, tanpa pelanggaran serius atau kritis, di empat gaya x dua mode.
// Gaya Kaca sekalian membuka katalog versi 3D supaya kontrol penampil ikut diperiksa.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const RUTE_LUAR = ['/', '/masuk', '/daftar', '/daftar/penyewa', '/tentang', '/tidak-ada'];
const RUTE_DALAM = [
	'/hari-ini',
	'/barang',
	'/tiket',
	'/tiket/SW-1207',
	'/terima/SW-1207',
	'/serahkan/SW-1211',
	'/kalender',
	'/jadwal',
	'/rak',
	'/rak/CAM-02',
	'/rak/baru',
	'/servis',
	'/modal',
	'/denda',
	'/pelanggan',
	'/pelanggan/c-dimas',
	'/pengaturan',
	'/cari?q=sony',
	'/permintaan/BK-0001'
];
// M9: layar penyewa, dibuka sebagai Dimas di tab yang sama (lewat /masuk?ganti=1).
const RUTE_PENYEWA = [
	'/sewa',
	'/sewa/cari',
	'/sewa/toko/t-rana',
	'/sewa/SW-1207',
	'/sewa/kabar',
	'/sewa/SW-9999'
];

for (const gaya of ['meja', 'studio', 'kaca', 'kontras'] as const)
	for (const tema of ['light', 'dark'] as const) {
		test(`axe semua rute, gaya ${gaya}, tema ${tema}`, async ({ page }) => {
			test.setTimeout(120_000);
			await page.addInitScript((g) => {
				if (g !== 'meja') localStorage.setItem('sewain:gaya', g);
				if (g === 'kaca') localStorage.setItem('sewain:katalog', '3d');
			}, gaya);
			await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
			const cek = async (rute: string) => {
				await page.goto(rute);
				await page.waitForTimeout(800);
				const hasil = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
				const berat = hasil.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
				expect(
					berat.map(
						(v) =>
							`${rute}: ${v.id} ${v.nodes
								.map((n) => n.target.join(' '))
								.slice(0, 3)
								.join(' | ')}`
					)
				).toEqual([]);
			};
			for (const r of RUTE_LUAR) await cek(r);
			await page.goto('/masuk');
			await page.getByRole('button', { name: /Coba dengan data contoh/ }).click();
			await page.waitForURL(/hari-ini/);
			for (const r of RUTE_DALAM) await cek(r);
			await page.goto('/masuk?ganti=1');
			await page.getByRole('button', { name: /Coba sebagai penyewa/ }).click();
			await page.waitForURL(/\/sewa$/);
			for (const r of RUTE_PENYEWA) await cek(r);
			await page.goto('/sewa/toko/t-rana');
			await page.getByRole('button', { name: /^DJI Osmo Pocket 3/ }).click();
			await cek('/sewa/toko/t-rana/booking');
		});
	}

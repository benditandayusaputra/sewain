// T29: axe di semua rute, tanpa pelanggaran serius atau kritis, di dua tema.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const RUTE_LUAR = ['/masuk', '/daftar', '/tentang', '/tidak-ada'];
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
	'/cari?q=sony'
];

for (const tema of ['light', 'dark'] as const) {
	test(`axe semua rute, tema ${tema}`, async ({ page }) => {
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
	});
}

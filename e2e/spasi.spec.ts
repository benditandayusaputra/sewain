// Jelajahi semua layar lewat tautan dan pastikan tidak ada teks yang menempel.
// HP dicek di tema terang, desktop di tema gelap, jadi kedua lebar dan kedua tema tercakup.
import { expect, test } from '@playwright/test';
import { pantauSpasi } from './spasi';

test('semua layar tanpa teks menempel', async ({ page }, info) => {
	test.setTimeout(180_000);
	await page.emulateMedia({ colorScheme: info.project.name === 'hp' ? 'light' : 'dark' });
	const temuan = await pantauSpasi(page);
	for (const r of ['/', '/masuk', '/daftar', '/tentang']) {
		await page.goto(r);
		await page.locator('main').first().waitFor();
	}
	await page.goto('/masuk');
	await page.getByRole('button', { name: /Coba dengan data contoh/ }).click();
	await expect(page).toHaveURL(/\/hari-ini$/);

	// Rute dinamis (tiket/SW-..., pelanggan/..., rak/...) cukup 3 contoh per pola.
	const antre = ['/hari-ini'];
	const dilihat = new Set(antre);
	const perPola = new Map<string, number>();
	while (antre.length) {
		const r = antre.shift()!;
		await page.goto(r);
		await page.locator('main').first().waitFor();
		await page.waitForLoadState('networkidle');
		for (const href of await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')!))) {
			const h = href.split('#')[0];
			if (!h || dilihat.has(h) || /^\/(masuk|daftar|dev|tentang)/.test(h)) continue;
			dilihat.add(h);
			const pola = h.split('?')[0].split('/').slice(0, 2).join('/');
			const n = (perPola.get(pola) ?? 0) + 1;
			perPola.set(pola, n);
			if (n <= 3 || h.split('/').length === 2) antre.push(h);
		}
	}
	expect(dilihat.size).toBeGreaterThan(20);

	// M9: layar penyewa (Dimas), termasuk form booking yang sudah berisi barang.
	await page.goto('/masuk?ganti=1');
	await page.getByRole('button', { name: /Coba sebagai penyewa/ }).click();
	await expect(page).toHaveURL(/\/sewa$/);
	for (const r of [
		'/sewa',
		'/sewa/cari',
		'/sewa/toko/t-rana',
		'/sewa/SW-1207',
		'/sewa/kabar',
		'/sewa/SW-9999'
	]) {
		await page.goto(r);
		await page.locator('main').first().waitFor();
	}
	await page.goto('/sewa/toko/t-rana');
	await page.getByRole('button', { name: /^DJI Osmo Pocket 3/ }).click();
	await page.getByRole('link', { name: /Ajukan booking/ }).click();
	await page.locator('main').first().waitFor();
	expect([...temuan], 'teks menempel tanpa spasi').toEqual([]);
});

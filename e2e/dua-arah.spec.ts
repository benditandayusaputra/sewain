// M9 P03: sesi penyewa, daftar penyewa, dan sinkron antartab (toko dan penyewa di satu browser).
import { expect, test, type Page } from '@playwright/test';
import { pantauSpasi } from './spasi';

let spasi: Set<string>;
test.beforeEach(async ({ page }) => {
	spasi = await pantauSpasi(page);
});
test.afterEach(() => {
	expect([...spasi], 'teks menempel tanpa spasi').toEqual([]);
});

async function cobaPenyewa(page: Page, url = '/masuk') {
	await page.goto(url);
	await page.getByRole('button', { name: /Coba sebagai penyewa/ }).click();
	await expect(page).toHaveURL(/\/sewa$/);
}

test('coba sebagai penyewa: Dimas melihat kabar telat, dan rute toko dialihkan ke Sewaku', async ({
	page
}) => {
	await cobaPenyewa(page);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halo, Dimas');
	await expect(page.getByText('SW-1207 lewat jam balik. Dendanya berjalan.')).toBeVisible();
	await page.goto('/hari-ini');
	await expect(page).toHaveURL(/\/sewa$/);
	await page.getByRole('button', { name: 'Keluar' }).click();
	await expect(page).toHaveURL(/\/masuk/);
});

test('masuk sebagai Rara dengan nomor WA', async ({ page }) => {
	await page.goto('/masuk');
	await page.getByLabel('Email atau nomor WA').fill('+62 813 9000 1234');
	await page.getByLabel('Kata sandi', { exact: true }).fill('penyewa24');
	await page.getByRole('button', { name: 'Masuk', exact: true }).click();
	await expect(page).toHaveURL(/\/sewa$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halo, Rara Anindita');
});

test('daftar sebagai penyewa dengan validasi', async ({ page }) => {
	await page.goto('/masuk');
	await page.getByRole('link', { name: 'Daftar sebagai penyewa' }).click();
	await expect(page).toHaveURL(/\/daftar\/penyewa$/);
	await page.getByRole('button', { name: 'Buat akun penyewa' }).click();
	await expect(page.getByRole('alert').first()).toContainText('Periksa');
	await expect(page.getByLabel('Nama')).toBeFocused();
	await page.getByLabel('Nama').fill('Sinta Lestari');
	await page.getByLabel('Nomor WhatsApp').fill('0812 9876 5432');
	await page.getByLabel('Kata sandi', { exact: true }).fill('sintasewa9');
	await page.getByText('Saya setuju').click();
	await page.getByRole('button', { name: 'Buat akun penyewa' }).click();
	// Nomor Dimas sudah dipakai akun penyewa contoh.
	await expect(page.locator('#wa-err')).toContainText('Nomor ini sudah terdaftar');
	await page.getByLabel('Nomor WhatsApp').fill('0857 1234 5678');
	await page.getByRole('button', { name: 'Buat akun penyewa' }).click();
	await expect(page).toHaveURL(/\/sewa$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halo, Sinta Lestari');
});

test('dua tab: toko menerima barang Dimas, tab penyewa langsung tahu', async ({ page, context }) => {
	// Tab 1: toko.
	await page.goto('/masuk');
	await page.getByRole('button', { name: /Coba dengan data contoh/ }).click();
	await expect(page).toHaveURL(/\/hari-ini$/);

	// Tab 2: penyewa. Sesi toko yang diingat tidak menghalangi berkat ?ganti=1.
	const tab2 = await context.newPage();
	await cobaPenyewa(tab2, '/masuk?ganti=1');
	await expect(tab2.getByText('SW-1207 lewat jam balik. Dendanya berjalan.')).toBeVisible();

	// Tab 1 tetap toko setelah dimuat ulang (sesi per tab).
	await page.reload();
	await expect(page).toHaveURL(/\/hari-ini$/);

	// Tab 1 menerima barang Dimas.
	await page.goto('/terima/SW-1207');
	await page.getByRole('button', { name: 'Kurang Baterai NP-FW50' }).click();
	await page.getByRole('button', { name: 'Sisanya ada' }).click();
	await page.getByRole('button', { name: 'Sudah ada' }).click();
	await page.getByRole('button', { name: 'Selesai, tagih 105.000' }).click();
	await expect(page.getByText(/KTP Dimas sudah dikembalikan/).first()).toBeVisible();

	// Tab 2 berubah tanpa dimuat ulang.
	await expect(
		tab2.getByRole('status').getByText('SW-1207 selesai. Terima kasih sudah menyewa.')
	).toBeVisible();
	await expect(tab2.getByRole('listitem').filter({ hasText: 'SW-1207 selesai' })).toBeVisible();
	await tab2.reload();
	await expect(tab2).toHaveURL(/\/sewa$/);
});

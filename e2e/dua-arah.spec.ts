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
	await expect(page.getByText('Sewaku · Dimas')).toBeVisible();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'1 sewa lewat jam balik. Kembalikan secepatnya supaya dendanya berhenti.'
	);
	await expect(page.getByText('Lewat jam balik', { exact: true })).toBeVisible();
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
	await expect(page.getByText('Sewaku · Rara Anindita')).toBeVisible();
	await expect(page.getByRole('region', { name: 'Booking' })).toContainText('BK-0001');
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
	await expect(page.getByText('Sewaku · Sinta Lestari')).toBeVisible();
});

test('dua tab: toko menerima barang Dimas, tab penyewa langsung tahu', async ({ page, context }) => {
	// Tab 1: toko.
	await page.goto('/masuk');
	await page.getByRole('button', { name: /Coba dengan data contoh/ }).click();
	await expect(page).toHaveURL(/\/hari-ini$/);

	// Tab 2: penyewa. Sesi toko yang diingat tidak menghalangi berkat ?ganti=1.
	const tab2 = await context.newPage();
	await cobaPenyewa(tab2, '/masuk?ganti=1');
	await expect(tab2.getByText('Lewat jam balik', { exact: true })).toBeVisible();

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
	await expect(tab2.getByRole('region', { name: 'Riwayat' })).toContainText('SW-1207');
	await expect(tab2.getByText('Lewat jam balik', { exact: true })).toHaveCount(0);
	await tab2.reload();
	await expect(tab2).toHaveURL(/\/sewa$/);
});

test('penyewa booking Osmo Pocket 3, lalu membatalkannya', async ({ page }) => {
	await cobaPenyewa(page);
	await page.getByRole('link', { name: 'Cari barang' }).first().click();
	await page.getByRole('link', { name: /Rana Kamera/ }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rana Kamera');
	// Alasan untuk penyewa tidak menyebut penyewa lain.
	const tidak = page.getByRole('region', { name: /Tidak bisa di tanggal itu/ });
	await expect(tidak).not.toContainText('Rizky');
	await expect(tidak).toContainText('Sudah dipesan s.d.');
	await page.getByRole('button', { name: /^DJI Osmo Pocket 3/ }).click();
	await page.getByRole('link', { name: /Ajukan booking/ }).click();
	await expect(page).toHaveURL(/\/booking$/);

	await page.getByRole('button', { name: 'Kirim booking' }).click();
	await expect(page.getByRole('alert').first()).toContainText('Jaminan');
	await page.getByText('KTP', { exact: true }).click();
	await page.getByLabel('Janji balik').fill('22.00');
	await page.getByLabel('Janji balik').blur();
	await expect(page.locator('#jamBalik-err')).toContainText('Toko tutup 21.00');
	await page.getByLabel('Janji balik').fill('17.00');
	await page.getByRole('button', { name: 'Kirim booking' }).click();

	await expect(page).toHaveURL(/\/sewa\/BK-0002$/);
	await expect(page.getByText('Menunggu konfirmasi', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Batalkan booking' }).click();
	await page.getByRole('button', { name: 'Ya, batalkan' }).click();
	await expect(page.getByText('Dibatalkan', { exact: true })).toBeVisible();
	await page.getByRole('link', { name: 'Sewaku' }).first().click();
	await expect(page.getByRole('region', { name: 'Booking' })).toContainText('BK-0002');
});

test('privasi: penyewa tidak bisa membuka sewa atau booking orang lain', async ({ page }) => {
	await cobaPenyewa(page);
	for (const kode of ['SW-1208', 'BK-0001', 'SW-9999']) {
		await page.goto(`/sewa/${kode}`);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sewa tidak ditemukan');
	}
	await page.goto('/sewa/SW-1207');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sony A6400 #2');
});

test('detail sewa Dimas: denda berjalan, komponen yang harus kembali, dan berkas kalender', async ({
	page
}) => {
	await cobaPenyewa(page);
	await page.getByRole('link', { name: 'Lihat sewa' }).first().click();
	await expect(page).toHaveURL(/\/sewa\/SW-1207$/);
	await expect(page.getByText(/Lewat 2 jam 10 menit/)).toBeVisible();
	await expect(page.getByRole('region', { name: 'Yang harus kembali' })).toContainText('Baterai NP-FW50');
	await expect(page.getByRole('region', { name: 'Tagihan' })).toContainText('Rp 30.000');
	const unduh = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Tambah ke kalender' }).click();
	const berkas = await unduh;
	expect(berkas.suggestedFilename()).toBe('sewain-SW-1207.ics');
	const isi = await (await berkas.createReadStream()).toArray();
	expect(Buffer.concat(isi).toString()).toContain('TRIGGER:-PT120M');
});

test('kabar: tanda baru hilang setelah dibuka', async ({ page }) => {
	await cobaPenyewa(page);
	await page.goto('/sewa/kabar');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/kabar baru$/);
	await expect(page.getByText('SW-1207 lewat jam balik. Dendanya berjalan.')).toBeVisible();
	await page.reload();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tidak ada kabar baru');
});

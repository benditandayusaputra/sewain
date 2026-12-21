// T31: PRD alur nomor 1 sampai 7, di viewport HP dan desktop.
import { expect, test, type Page } from '@playwright/test';
import { pantauSpasi } from './spasi';

// Setiap state yang dilewati alur (dialog, galat, toast, keranjang) ikut dicek spasinya.
let spasi: Set<string>;
test.beforeEach(async ({ page }) => {
	spasi = await pantauSpasi(page);
});
test.afterEach(() => {
	expect([...spasi], 'teks menempel tanpa spasi').toEqual([]);
});

const hp = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

async function masukContoh(page: Page) {
	await page.goto('/masuk');
	await page.getByRole('button', { name: /Coba dengan data contoh/ }).click();
	await expect(page).toHaveURL(/\/hari-ini$/);
}

test('alur utama juri dari masuk sampai balik modal', async ({ page }) => {
	// 1. Masuk dengan data contoh
	await masukContoh(page);
	await expect(page.getByText('Data contoh · jam 18.55')).toBeVisible();

	// 2. Hari ini: kalimat ringkasan dan tiket Dimas telat 2 jam 10 menit
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'3 barang kembali hari ini, 1 belum datang.'
	);
	const kartuDimas = page.locator('[data-tiket="SW-1207"]:visible');
	await expect(kartuDimas).toContainText('Lewat 2 jam 10 menit');

	// 3. Terima barang Dimas: baterai 1/2, telat 2 jam, tagih 105.000, LUNAS, KTP kembali
	await kartuDimas.getByRole('link', { name: /^Terima/ }).click();
	await expect(page).toHaveURL(/\/terima\/SW-1207$/);
	await expect(page.getByText('Janji balik 16.45, datang 18.55')).toBeVisible();
	await page.getByRole('button', { name: 'Kurang Baterai NP-FW50' }).click();
	await expect(page.getByText('1/2', { exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Sisanya ada' }).click();
	await page.getByRole('button', { name: 'Sudah ada' }).click();
	const nota = page.getByRole('region', { name: 'Nota' });
	await expect(nota).toContainText(/telat 2 jam × 15.000/i);
	await expect(nota).toContainText(/baterai np-fw50 ×1/i);
	await expect(nota).toContainText('Rp 105.000');
	await page.getByRole('button', { name: 'Selesai, tagih 105.000' }).click();
	await expect(page.getByText(/KTP Dimas sudah dikembalikan/).first()).toBeVisible();
	await expect(page.getByText('CAM-02 kembali ke rak', { exact: false })).toBeVisible();
	await page.getByRole('link', { name: 'Kembali ke hari ini' }).last().click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'3 barang kembali hari ini, 1 sudah diterima.'
	);

	// 4. Sewa baru 10 sampai 12 Des: X-T30 #2 + Rode, Paket Vlog nonaktif, total Rp 300.000
	await page.goto('/barang');
	const tidakBisa = page.getByRole('region', { name: 'Tidak bisa di tanggal itu' });
	await expect(tidakBisa).toContainText('Di Rizky s.d.');
	await expect(tidakBisa).toContainText('Dipesan Kevin');
	await page.getByRole('button', { name: /^Fujifilm X-T30 #2/ }).click();
	await page.getByRole('button', { name: /^Rode Wireless GO/ }).click();
	await expect(page.getByRole('button', { name: /^Paket Vlog/ })).toBeDisabled();
	await expect(page.getByText('Rode sudah dipilih terpisah')).toBeVisible();
	await expect(page.getByRole('status').filter({ hasText: 'barang' })).toContainText('2 barang · 2 hari');
	await expect(page.getByText('total Rp 300.000')).toBeAttached();

	// 5. Buat tiket: validasi WA salah, lalu simpan dengan KTM dan DP
	await page.getByRole('link', { name: /Buat tiket/ }).click();
	await expect(page).toHaveURL(/\/tiket\/baru$/);
	await page.getByRole('button', { name: 'Penyewa baru' }).click();
	await page.getByLabel('Nama penyewa').fill('Nabila Rahma');
	await page.getByLabel('Nomor WA penyewa').fill('812 3456');
	await page.getByText('KTM', { exact: true }).click();
	await page.getByLabel('DP (boleh kosong)').fill('100000');
	await page.getByRole('button', { name: /Simpan tiket/ }).click();
	await expect(page.getByText('Awali dengan 08 atau +62, minimal 10 angka.').first()).toBeVisible();
	await expect(page.getByLabel('Nomor WA penyewa')).toBeFocused();
	await page.getByLabel('Nomor WA penyewa').fill('0812 1111 2222');
	await page.getByRole('button', { name: /Simpan tiket · Rp 300.000/ }).click();
	await expect(page).toHaveURL(/\/tiket\/SW-1218$/);
	await expect(page.getByText('Dipesan', { exact: true })).toBeVisible();

	// 6. Serahkan: checklist komponen dan foto kondisi keluar, lalu status di luar
	await page.getByRole('link', { name: 'Serahkan barang' }).click();
	await expect(page).toHaveURL(/\/serahkan\/SW-1218$/);
	await page.getByRole('button', { name: /^Serahkan barang/ }).click();
	await expect(page.getByText(/Centang semua komponen yang dibawa penyewa/)).toBeVisible();
	await page.getByRole('button', { name: 'Centang semua' }).click();
	await page.getByRole('button', { name: 'Pakai foto contoh' }).click();
	await page.getByRole('button', { name: /^Serahkan barang/ }).click();
	await expect(page).toHaveURL(/\/tiket\/SW-1218$/);
	await expect(page.getByText('Di luar', { exact: true })).toBeVisible();

	// 7. Kalender: CAM-02 kosong hari ini, CAM-04 dan AUD-01 terisi Nabila, lalu balik modal
	if (hp(page)) {
		await page.goto('/jadwal');
		await page.getByRole('button', { name: /^CAM-04 Fujifilm/ }).click();
		await expect(page.getByRole('link', { name: /Nabila Rahma · di luar/ })).toBeVisible();
	} else {
		await page.goto('/kalender');
		await expect(page.getByRole('button', { name: /^CAM-02 .*belum kembali/ })).toHaveCount(0);
		await expect(
			page.getByRole('button', { name: /^CAM-04 Fujifilm X-T30 #2, sedang disewa Nabila Rahma/ })
		).toBeVisible();
		await expect(
			page.getByRole('button', { name: /^AUD-01 Rode Wireless GO, sedang disewa Nabila Rahma/ })
		).toBeVisible();
	}
	await page.goto('/modal');
	await expect(page.getByRole('img', { name: /Balik modal \d+ persen/ }).first()).toBeVisible();
	await expect(page.getByText('84 persen')).toBeAttached();
});

test('rute tanpa login diarahkan ke Masuk dan kembali setelah masuk', async ({ page }) => {
	await page.goto('/modal');
	await expect(page).toHaveURL(/\/masuk\?ke=%2Fmodal/);
	await page.getByLabel('Email atau nomor WA').fill('demo@ranakamera.id');
	await page.getByLabel('Kata sandi', { exact: true }).fill('salah123');
	await page.getByRole('button', { name: 'Masuk', exact: true }).click();
	await expect(page.getByText('Kata sandi salah.', { exact: false }).first()).toBeVisible();
	await page.getByLabel('Kata sandi', { exact: true }).fill('ranakamera24');
	await page.getByRole('button', { name: 'Masuk', exact: true }).click();
	await expect(page).toHaveURL(/\/modal$/);
});

test('halaman depan: hero untuk toko dan penyewa, alur menyewakan terbaca', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Toko tahu\.\s*Penyewa juga\./);
	const peran = page.getByRole('group', { name: /pilih peranmu/i });
	await expect(peran.getByRole('button')).toHaveCount(2);
	await expect(peran.getByRole('button', { name: /Coba sebagai penyewa/ })).toBeVisible();
	const alur = page.getByRole('region', { name: /Dari rak ke tangan penyewa/ });
	await expect(alur.getByRole('heading', { level: 3, name: /^Langkah \d/ })).toHaveCount(4);
	await expect(alur.getByRole('img', { name: /total Rp 105\.000/ })).toBeAttached();
	await peran.getByRole('button', { name: /Coba dengan data contoh/ }).click();
	await expect(page).toHaveURL(/\/hari-ini$/);
	await page.goto('/');
	await expect(page.getByRole('link', { name: /Buka meja sewa/ }).first()).toBeVisible();
});

test('daftar toko baru 2 langkah dengan validasi', async ({ page }) => {
	await page.goto('/daftar');
	await page.getByRole('button', { name: /Lanjut: jam buka/ }).click();
	await expect(page.getByRole('alert').first()).toContainText('Periksa');
	await page.getByLabel('Nama toko').fill('Lensa Kampus');
	await page.getByLabel('Nama pemilik').fill('Rina');
	await page.getByLabel('Nomor WhatsApp').fill('0813 5555 6666');
	await page.getByLabel('Kata sandi', { exact: true }).fill('lensakampus9');
	await page.getByText('Saya setuju').click();
	await page.getByRole('button', { name: /Lanjut: jam buka/ }).click();
	await expect(page.getByText('LANGKAH 2 DARI 2')).toBeVisible();
	await page.getByLabel('Nama unit').fill('Canon M50 #1');
	await page.getByLabel('Tarif per hari (Rp)').fill('70000');
	await page.getByRole('button', { name: 'Buka toko' }).click();
	await expect(page).toHaveURL(/\/hari-ini$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tidak ada barang yang kembali hari ini.');
});

test('alur keyboard saja: masuk contoh sampai halaman terima', async ({ page }) => {
	await page.goto('/masuk');
	const demo = page.getByRole('button', { name: /Coba dengan data contoh/ });
	for (let i = 0; i < 25 && !(await demo.evaluate((el) => el === document.activeElement)); i++)
		await page.keyboard.press('Tab');
	await expect(demo).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/hari-ini$/);
	// Tautan "Lewati ke konten" adalah tab pertama.
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Lewati ke konten' })).toBeFocused();
	// Pakai tautan lewati seperti pengguna keyboard sungguhan, supaya tidak menelusuri seluruh sidebar.
	await page.keyboard.press('Enter');
	await expect(page.locator('#konten')).toBeFocused();
	const terima = page.locator('[data-tiket="SW-1207"]:visible').getByRole('link', { name: /^Terima/ });
	for (let i = 0; i < 40 && !(await terima.evaluate((el) => el === document.activeElement)); i++)
		await page.keyboard.press('Tab');
	await expect(terima).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/terima\/SW-1207$/);
});

test('halaman tidak ditemukan', async ({ page }) => {
	await page.goto('/tidak-ada-di-rak');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halaman ini tidak ditemukan.');
});

test('tema gelap tersimpan dan tidak berkedip setelah muat ulang', async ({ page }) => {
	await masukContoh(page);
	await page.goto('/pengaturan');
	await page.getByRole('main').getByRole('button', { name: 'Gelap' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await page.reload();
	// Atribut sudah terpasang oleh skrip inline sebelum aplikasi berjalan.
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('penyimpanan penuh tampil sebagai pesan, bukan diam', async ({ page }) => {
	await masukContoh(page);
	await page.goto('/pelanggan/c-dimas');
	await expect(page.getByLabel('Catatan')).toBeVisible();
	await page.evaluate(() => {
		Storage.prototype.setItem = () => {
			throw new DOMException('penuh', 'QuotaExceededError');
		};
	});
	await page.getByLabel('Catatan').fill('Catatan baru');
	await page.getByRole('button', { name: 'Simpan catatan' }).click();
	await expect(page.getByRole('alert').filter({ hasText: 'Penyimpanan browser penuh' })).toBeVisible();
});

test('toko tanpa barang menampilkan state kosong', async ({ page }) => {
	await page.goto('/daftar');
	await page.getByLabel('Nama toko').fill('Toko Kosong');
	await page.getByLabel('Nama pemilik').fill('Bima');
	await page.getByLabel('Nomor WhatsApp').fill('0813 7777 8888');
	await page.getByLabel('Kata sandi', { exact: true }).fill('tokokosong1');
	await page.getByText('Saya setuju').click();
	await page.getByRole('button', { name: /Lanjut: jam buka/ }).click();
	await page.getByText('Tambahkan satu unit sekarang').click();
	await page.getByRole('button', { name: 'Buka toko' }).click();
	await expect(page).toHaveURL(/\/rak$/);
	await expect(page.getByText('Rak masih kosong')).toBeVisible();
	await page.goto('/barang');
	await expect(page.getByText('Rak masih kosong')).toBeVisible();
});

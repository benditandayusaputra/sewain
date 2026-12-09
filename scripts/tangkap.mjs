// Tangkapan layar untuk cek visual dan PDF ringkasan.
// Pakai: node scripts/tangkap.mjs <baseURL> <folder-keluar> <rute,...> [lebar,...] [tema,...]
// Contoh: node scripts/tangkap.mjs http://localhost:5173 out /masuk,/hari-ini 390,1440 light,dark
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const [
	base = 'http://localhost:5173',
	keluar = 'tangkapan',
	rute = '/hari-ini',
	lebar = '390,1440',
	tema = 'light'
] = process.argv.slice(2);
mkdirSync(keluar, { recursive: true });
const browser = await chromium.launch();
for (const w of lebar.split(',').map(Number)) {
	for (const t of tema.split(',')) {
		const ctx = await browser.newContext({
			viewport: { width: w, height: w < 768 ? 844 : 900 },
			colorScheme: t,
			reducedMotion: 'reduce'
		});
		const page = await ctx.newPage();
		page.on('pageerror', (e) => console.error('pageerror', e.message));
		// Masuk ke toko demo sekali per konteks.
		await page.goto(`${base}/masuk`);
		if (process.env.AUTH) {
			await page.waitForTimeout(900);
			await page.screenshot({ path: `${keluar}/masuk-${w}-${t}.png`, fullPage: true });
			await page.goto(`${base}/daftar`);
			await page.waitForTimeout(900);
			await page.screenshot({ path: `${keluar}/daftar-${w}-${t}.png`, fullPage: true });
			await page.goto(`${base}/masuk`);
		}
		await page.getByRole('button', { name: /Coba dengan data contoh/ }).click();
		await page.waitForURL(/hari-ini/);
		for (const r of rute.split(',')) {
			await page.goto(`${base}${r}`);
			await page.waitForTimeout(900);
			const nama = `${r.replace(/[/?=&]+/g, '_').replace(/^_/, '') || 'root'}-${w}-${t}.png`;
			await page.screenshot({ path: `${keluar}/${nama}`, fullPage: process.env.FULL !== '0' });
			console.log('ok', nama);
		}
		await ctx.close();
	}
}
await browser.close();

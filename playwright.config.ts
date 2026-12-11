import { defineConfig, devices } from '@playwright/test';

// Tes jalan di build statis (sama seperti di server produksi), dengan reduced motion supaya stabil.
export default defineConfig({
	testDir: 'e2e',
	timeout: 60_000,
	fullyParallel: false,
	workers: 1,
	reporter: [['list'], ['json', { outputFile: 'test-results/hasil.json' }]],
	// BASE_URL diisi untuk menguji situs yang sudah di-deploy (tanpa server lokal).
	webServer: process.env.BASE_URL
		? undefined
		: {
				command: 'pnpm build && pnpm preview --port 4173 --strictPort',
				port: 4173,
				reuseExistingServer: true,
				timeout: 180_000
			},
	use: {
		baseURL: process.env.BASE_URL ?? 'http://localhost:4173',
		reducedMotion: 'reduce',
		locale: 'id-ID',
		timezoneId: 'Asia/Jakarta',
		trace: 'retain-on-failure'
	},
	projects: [
		{
			name: 'hp',
			use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, browserName: 'chromium' }
		},
		{ name: 'desktop', use: { viewport: { width: 1440, height: 900 }, browserName: 'chromium' } }
	]
});

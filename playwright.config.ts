import { defineConfig, devices } from '@playwright/test';

// Tes jalan di build statis (sama seperti di Vercel), dengan reduced motion supaya stabil.
export default defineConfig({
	testDir: 'e2e',
	timeout: 60_000,
	fullyParallel: false,
	workers: 1,
	reporter: [['list'], ['json', { outputFile: 'test-results/hasil.json' }]],
	webServer: {
		command: 'pnpm build && pnpm preview --port 4173 --strictPort',
		port: 4173,
		reuseExistingServer: true,
		timeout: 180_000
	},
	use: {
		baseURL: 'http://localhost:4173',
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

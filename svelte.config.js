import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		// SPA: semua rute dilayani oleh index.html, data hidup di localStorage.
		adapter: adapter({ fallback: 'index.html' })
	}
};

export default config;

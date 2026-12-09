// Penjaga spasi: Svelte membuang spasi di awal/akhir blok {#if}, jadi teks bisa menempel
// ("Rp 2.055.000· 7× telat"). Cek ini mencari batas antar elemen inline yang huruf, angka,
// atau titik tengahnya bersentuhan tanpa spasi, di setiap perubahan DOM.
import type { Page } from '@playwright/test';

function pindai() {
	const blok = (n: Node) => {
		let e = n.parentElement;
		while (e && getComputedStyle(e).display.startsWith('inline')) e = e.parentElement;
		return e;
	};
	const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	const hasil: string[] = [];
	let prev: Node | null = null;
	for (let n = w.nextNode(); n; n = w.nextNode()) {
		const el = n.parentElement;
		if (!n.textContent?.trim() || !el?.getClientRects().length) continue;
		if (el.closest('script,style,svg,.sr-only,[aria-hidden="true"]')) continue;
		if (prev && prev.parentElement !== el && blok(prev) === blok(n)) {
			const a = prev.textContent ?? '';
			const b = n.textContent ?? '';
			if (/[\p{L}\p{N}·]$/u.test(a) && /^[\p{L}\p{N}·]/u.test(b))
				hasil.push(`${location.pathname}: "${a.trim().slice(-30)}" + "${b.trim().slice(0, 30)}"`);
		}
		prev = n;
	}
	return hasil;
}

/** Pasang sebelum page.goto pertama; kembalikan daftar temuan (unik) yang terus terisi. */
export async function pantauSpasi(page: Page) {
	const temuan = new Set<string>();
	await page.exposeFunction('__laporSpasi', (s: string[]) => s.forEach((x) => temuan.add(x)));
	await page.addInitScript(`(() => {
		const pindai = ${pindai.toString()};
		let antre = false;
		const jalan = () => { antre = false; const h = pindai(); if (h.length) window.__laporSpasi(h); };
		new MutationObserver(() => { if (!antre) { antre = true; requestAnimationFrame(jalan); } })
			.observe(document, { subtree: true, childList: true, characterData: true });
	})()`);
	return temuan;
}

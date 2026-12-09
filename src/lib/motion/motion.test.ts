// @vitest-environment jsdom
// T14: tidak ada tween yang tertinggal setelah elemen dilepas, dan reduced motion hanya fade pendek.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gsap } from 'gsap';
import { muatGerak } from './inti';
import { hitung, masuk, stagger } from './actions';

function aturReduced(kurang: boolean) {
	window.matchMedia = vi.fn().mockImplementation((q: string) => ({
		matches: q.includes(': reduce') ? kurang : !kurang,
		media: q,
		addEventListener: () => {},
		removeEventListener: () => {},
		addListener: () => {},
		removeListener: () => {},
		onchange: null,
		dispatchEvent: () => false
	}));
}

const aktif = () =>
	gsap.globalTimeline.getChildren(true, true, true).filter((t) => t.isActive() || !t.progress());

function buatDaftar(n = 3) {
	const el = document.createElement('div');
	for (let i = 0; i < n; i++) el.appendChild(document.createElement('section'));
	document.body.appendChild(el);
	return el;
}

afterEach(() => {
	document.body.innerHTML = '';
	gsap.globalTimeline.clear();
});

describe('lapisan gerak', () => {
	it('tween dibersihkan setelah action di-destroy (pindah rute)', async () => {
		aturReduced(false);
		await muatGerak();
		// Seperti di layar: A1 di seksi halaman, A2 di daftar di dalam seksi (elemen berbeda).
		const halaman = buatDaftar(3);
		const daftar = halaman.children[1] as HTMLElement;
		for (let i = 0; i < 12; i++) daftar.appendChild(document.createElement('article'));
		const a = masuk(halaman, undefined) as { destroy: () => void };
		const b = stagger(daftar, undefined) as { destroy: () => void };
		expect(aktif().length).toBeGreaterThan(0);
		a.destroy();
		b.destroy();
		expect(aktif()).toHaveLength(0);
		// revert mengembalikan gaya asli
		for (const s of [...halaman.children, ...daftar.children])
			expect((s as HTMLElement).style.opacity).toBe('');
	});

	it('stagger hanya menganimasikan maksimal 8 item', async () => {
		aturReduced(false);
		await muatGerak();
		const el = buatDaftar(12);
		const a = stagger(el, undefined) as { destroy: () => void };
		const target = new Set(aktif().flatMap((t) => (t as gsap.core.Tween).targets()));
		expect(target.size).toBe(8);
		a.destroy();
	});

	it('reduced motion: tanpa geser, hanya fade pendek', async () => {
		aturReduced(true);
		await muatGerak();
		const el = buatDaftar(3);
		const a = masuk(el, undefined) as { destroy: () => void };
		const tw = aktif() as gsap.core.Tween[];
		expect(tw.length).toBeGreaterThan(0);
		for (const t of tw) {
			expect(t.duration()).toBeLessThanOrEqual(0.12);
			expect(t.vars.y).toBeUndefined();
		}
		a.destroy();
		expect(aktif()).toHaveLength(0);
	});

	it('hitung langsung menulis angka akhir saat reduced motion', async () => {
		aturReduced(true);
		await muatGerak();
		const el = document.createElement('span');
		const a = hitung(el, { nilai: 100, dari: 0, format: (n) => `Rp ${n}` }) as {
			update: (p: unknown) => void;
			destroy: () => void;
		};
		expect(el.textContent).toBe('Rp 100');
		a.update({ nilai: 300, format: (n: number) => `Rp ${n}` });
		expect(el.textContent).toBe('Rp 300');
		a.destroy();
	});
});

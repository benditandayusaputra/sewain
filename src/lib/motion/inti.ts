// Satu-satunya tempat yang memuat GSAP. Dimuat dinamis supaya tidak masuk bundel awal.
// Lisensi: GSAP Standard "No Charge" License (bukan OSI). Untuk main aman, ganti isi folder ini
// dengan Motion (MIT) tanpa mengubah komponen.
import type { gsap as GSAP } from 'gsap';
import type { Flip as FlipT } from 'gsap/Flip';

export type Gsap = typeof GSAP;
export interface Mesin {
	gsap: Gsap;
	Flip: typeof FlipT;
}

let janji: Promise<Mesin> | null = null;
let siap: Mesin | null = null;

/** Muat GSAP + Flip + CustomEase sekali. */
export function muatGerak(): Promise<Mesin> {
	janji ??= Promise.all([import('gsap'), import('gsap/Flip'), import('gsap/CustomEase')]).then(
		([g, f, c]) => {
			g.gsap.registerPlugin(f.Flip, c.CustomEase);
			siap = { gsap: g.gsap, Flip: f.Flip };
			return siap;
		}
	);
	return janji;
}

/** Muat GSAP saat browser senggang, setelah konten pertama tampil. */
export function muatSaatSenggang() {
	const ric = (globalThis as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void })
		.requestIdleCallback;
	if (ric) ric(() => void muatGerak(), { timeout: 2500 });
	else setTimeout(() => void muatGerak(), 1200);
}

/** Mesin yang sudah dimuat, atau null kalau belum (animasi dilewati, konten tetap tampil). */
export const mesin = () => siap;

export const QUERY_KURANG = '(prefers-reduced-motion: reduce)';
export const kurangGerak = () => typeof matchMedia === 'function' && matchMedia(QUERY_KURANG).matches;

/**
 * Jalankan animasi di dalam `gsap.matchMedia()` (yang membungkus `gsap.context()`), dengan cabang untuk
 * reduced motion. Mengembalikan fungsi revert yang wajib dipanggil saat elemen dilepas.
 */
export function jalankan(
	scope: Element,
	normal: (g: Mesin) => void,
	kurang: (g: Mesin) => void = (g) => g.gsap.set(scope, { clearProps: 'opacity,transform' }),
	opsi: { tunggu?: boolean } = {}
): () => void {
	let mm: ReturnType<Gsap['matchMedia']> | null = null;
	let batal = false;
	const mulai = (g: Mesin) => {
		if (batal) return;
		mm = g.gsap.matchMedia();
		mm.add(
			{ normal: '(prefers-reduced-motion: no-preference)', kurang: QUERY_KURANG },
			(ctx) => {
				if (ctx.conditions?.kurang) kurang(g);
				else normal(g);
			},
			scope
		);
	};
	// GSAP dimuat saat browser senggang. Kalau belum siap, animasi masuk dilewati (konten langsung
	// tampil, tanpa kedip); hanya animasi dekoratif yang boleh menunggu (opsi.tunggu).
	if (siap) mulai(siap);
	else if (opsi.tunggu) muatGerak().then(mulai, () => {});
	else void muatGerak();
	return () => {
		batal = true;
		mm?.revert();
	};
}

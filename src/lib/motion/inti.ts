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
	kurang: (g: Mesin) => void = (g) => g.gsap.set(scope, { clearProps: 'opacity,transform' })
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
	if (siap) mulai(siap);
	else muatGerak().then(mulai, () => {});
	return () => {
		batal = true;
		mm?.revert();
	};
}

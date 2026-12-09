// Helper Flip: rekam posisi sebelum state berubah, mainkan setelah DOM diperbarui.
// Dipakai A4 (label navigasi bawah), A5 (label sidebar), dan A7 (kartu pindah baris).
import { tick } from 'svelte';
import { kurangGerak, mesin } from './inti';
import { dur, ease } from './tokens';

type Target = string | Element | Element[] | NodeListOf<Element>;

/** Rekam posisi elemen sebelum navigasi (opaque, null kalau GSAP belum siap atau reduced motion). */
export function rekamFlip(pilih: string): unknown {
	const m = mesin();
	if (!m || kurangGerak()) return null;
	return m.Flip.getState(pilih);
}

/** Mainkan perpindahan dari posisi yang direkam, lalu label berayun kecil (A4, A5). */
export async function mainkanFlip(state: unknown, pilih: string) {
	const m = mesin();
	if (!m || !state) return;
	await tick();
	const target = document.querySelectorAll(pilih);
	if (!target.length) return;
	m.Flip.from(state as ReturnType<typeof m.Flip.getState>, {
		targets: target,
		duration: dur.sedang,
		ease: ease.geser,
		onComplete: () => {
			// Kemiringan label memakai properti CSS `rotate`, jadi ayunan di `transform` tidak bertabrakan.
			m.gsap.fromTo(
				target,
				{ rotation: 6 },
				{ rotation: 0, transformOrigin: '50% 0%', duration: 0.8, ease: ease.pegas, clearProps: 'transform' }
			);
		}
	});
}

/**
 * Jalankan `ubah` (yang mengubah state Svelte), lalu animasikan elemen `target` dari posisi lama ke baru.
 * Elemen dikenali lewat atribut `data-flip-id`.
 */
export async function flipSaat(
	target: Target,
	ubah: () => void,
	opsi: { skala?: boolean; scope?: Element } = {}
) {
	const m = mesin();
	if (!m || kurangGerak()) {
		ubah();
		return;
	}
	const ambil = () =>
		typeof target === 'string' ? (opsi.scope ?? document).querySelectorAll(target) : target;
	const state = m.Flip.getState(ambil(), { props: 'opacity' });
	ubah();
	await tick();
	m.Flip.from(state, {
		targets: ambil(),
		duration: dur.sedang,
		ease: ease.geser,
		scale: opsi.skala ?? false,
		absolute: false,
		nested: true,
		onEnter: (el) => m.gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: dur.cepat }),
		onLeave: (el) => m.gsap.to(el, { opacity: 0, duration: dur.cepat })
	});
}

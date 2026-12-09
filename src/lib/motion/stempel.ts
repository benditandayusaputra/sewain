// Animasi cap (LUNAS, SIAP SEWA). A11.
import { kurangGerak, mesin } from './inti';
import { dur, ease } from './tokens';

/** Cap jatuh: scale 1,6 ke 1, rotasi -18 ke -8, lalu kartu bergetar kecil saat cap mendarat. */
export function capJatuh(cap: Element | null | undefined, kartu?: Element | null): Promise<void> {
	const m = mesin();
	if (!cap || !m) return Promise.resolve();
	const { gsap } = m;
	if (kurangGerak())
		return new Promise((r) =>
			gsap.fromTo(cap, { opacity: 0 }, { opacity: 1, duration: dur.instan, onComplete: () => r() })
		);
	return new Promise((r) => {
		const tl = gsap.timeline({ onComplete: () => r() });
		tl.fromTo(
			cap,
			{ scale: 1.6, rotation: -18, opacity: 0 },
			{ scale: 1, rotation: -8, opacity: 1, duration: dur.sedang, ease: ease.stempel }
		);
		if (kartu)
			tl.fromTo(
				kartu,
				{ y: 0 },
				{ keyframes: { y: [0, 2, 0] }, duration: dur.cepat, ease: 'none', clearProps: 'transform' },
				'-=0.08'
			);
	});
}

// Svelte actions untuk katalog animasi MOTION.md bagian 4. Hanya transform dan opacity
// (kecuali centang yang tergambar lewat stroke-dashoffset, sesuai A9 dan A15).
import type { Action } from 'svelte/action';
import { jalankan, kurangGerak, mesin } from './inti';
import { MAKS_STAGGER, dur, ease, stagger as JEDA } from './tokens';

const fadeSaja = (el: Element | Element[]) => {
	const m = mesin();
	m?.gsap.from(el, { opacity: 0, duration: dur.instan });
};

/** A1: seksi naik 8 px + fade setelah pindah rute. Anak langsung dianimasikan berurutan. */
export const masuk: Action<HTMLElement, { pilih?: string; tunda?: number } | undefined> = (node, opsi) => {
	const anak = () => [...node.querySelectorAll<HTMLElement>(opsi?.pilih ?? ':scope > *')];
	const revert = jalankan(
		node,
		({ gsap }) => {
			gsap.from(anak(), {
				y: 8,
				opacity: 0,
				duration: dur.sedang,
				ease: ease.keluar,
				stagger: 0.06,
				delay: opsi?.tunda ?? 0,
				clearProps: 'transform,opacity'
			});
		},
		({ gsap }) => {
			gsap.from(anak(), { opacity: 0, duration: dur.instan, clearProps: 'opacity' });
		}
	);
	return { destroy: revert };
};

/** A2: daftar muncul berurutan, maksimal 8 item, sisanya langsung tampil. */
export const stagger: Action<HTMLElement, { pilih?: string; tunda?: number } | undefined> = (node, opsi) => {
	const revert = jalankan(
		node,
		({ gsap }) => {
			const item = [...node.querySelectorAll<HTMLElement>(opsi?.pilih ?? ':scope > *')].slice(
				0,
				MAKS_STAGGER
			);
			gsap.from(item, {
				y: 8,
				opacity: 0,
				duration: dur.sedang,
				ease: ease.keluar,
				stagger: JEDA,
				delay: opsi?.tunda ?? 0,
				clearProps: 'transform,opacity'
			});
		},
		() => {}
	);
	return { destroy: revert };
};

/** A4/A5: label gantung berayun kecil (6 derajat ke 0) setiap kali `kunci` berubah. */
export const ayun: Action<HTMLElement, unknown> = (node, kunci) => {
	let terakhir = kunci;
	let revert = () => {};
	const main = () => {
		revert();
		revert = jalankan(
			node,
			({ gsap }) => {
				gsap.fromTo(
					node,
					{ rotation: 6 },
					{
						rotation: 0,
						duration: 0.8,
						ease: ease.pegas,
						transformOrigin: '50% 0%',
						clearProps: 'rotate,transform'
					}
				);
			},
			() => {}
		);
	};
	return {
		update(k) {
			if (k !== terakhir) {
				terakhir = k;
				main();
			}
		},
		destroy: () => revert()
	};
};

/** A8/A10/A18: angka dihitung naik atau turun. Teks akhir selalu benar, meski animasi mati. */
export const hitung: Action<
	HTMLElement,
	{ nilai: number; format: (n: number) => string; dari?: number; tunda?: number }
> = (node, p) => {
	let sekarang = p.dari ?? p.nilai;
	let fmt = p.format;
	let revert = () => {};
	const ke = (nilai: number, tunda = 0) => {
		revert();
		if (kurangGerak() || !mesin()) {
			sekarang = nilai;
			node.textContent = fmt(nilai);
		}
		const obj = { v: sekarang };
		revert = jalankan(
			node,
			({ gsap }) => {
				gsap.to(obj, {
					v: nilai,
					duration: dur.sedang,
					delay: tunda,
					ease: ease.keluar,
					onUpdate: () => {
						sekarang = obj.v;
						node.textContent = fmt(Math.round(obj.v));
					},
					onComplete: () => {
						sekarang = nilai;
						node.textContent = fmt(nilai);
					}
				});
			},
			() => {
				sekarang = nilai;
				node.textContent = fmt(nilai);
			}
		);
	};
	node.textContent = fmt(sekarang);
	if (sekarang !== p.nilai) ke(p.nilai, p.tunda);
	return {
		update(b) {
			fmt = b.format;
			if (b.nilai !== sekarang) ke(b.nilai);
			else node.textContent = fmt(b.nilai);
		},
		destroy: () => revert()
	};
};

/** A3: garis bawah merah tergambar dari kiri setelah A1 selesai. */
export const garisBawah: Action<HTMLElement> = (node) => {
	const revert = jalankan(
		node,
		({ gsap }) => {
			gsap.from(node, {
				scaleX: 0,
				transformOrigin: '0% 50%',
				duration: dur.lambat,
				ease: ease.keluar,
				delay: 0.35,
				clearProps: 'transform'
			});
		},
		() => {}
	);
	return { destroy: revert };
};

/** A14: bar baru tumbuh dari kiri, satu kali. */
export const tumbuh: Action<HTMLElement, boolean | undefined> = (node, aktif) => {
	if (!aktif) return {};
	const revert = jalankan(
		node,
		({ gsap }) => {
			gsap.from(node, {
				scaleX: 0,
				transformOrigin: '0% 50%',
				duration: dur.lambat,
				ease: ease.keluar,
				clearProps: 'transform'
			});
		},
		() => fadeSaja(node)
	);
	return { destroy: revert };
};

/** A18: bar persen terisi dari 0 saat pertama terlihat. Elemen memakai transform scaleX(nilai). */
export const isiBar: Action<HTMLElement, number> = (node, nilai) => {
	let revert = () => {};
	const skala = Math.min(1, Math.max(0, nilai / 100));
	node.style.transformOrigin = '0% 50%';
	node.style.transform = `scaleX(${skala})`;
	const io =
		typeof IntersectionObserver === 'function'
			? new IntersectionObserver((e) => {
					if (!e.some((x) => x.isIntersecting)) return;
					io?.disconnect();
					revert = jalankan(
						node,
						({ gsap }) => {
							gsap.fromTo(node, { scaleX: 0 }, { scaleX: skala, duration: dur.lambat, ease: ease.keluar });
						},
						() => {}
					);
				})
			: null;
	io?.observe(node);
	return {
		update(n) {
			node.style.transform = `scaleX(${Math.min(1, Math.max(0, n / 100))})`;
		},
		destroy() {
			io?.disconnect();
			revert();
		}
	};
};

/** A13: grid bergeser 24 px ke arah navigasi + crossfade. Panggil saat minggu berganti. */
export function geserMinggu(el: HTMLElement | undefined, arah: 1 | -1) {
	const m = mesin();
	if (!el || !m) return;
	if (kurangGerak()) return void m.gsap.from(el, { opacity: 0, duration: dur.instan });
	m.gsap.fromTo(
		el,
		{ x: 24 * arah, opacity: 0 },
		{ x: 0, opacity: 1, duration: dur.sedang, ease: ease.keluar, clearProps: 'transform,opacity' }
	);
}

/** A9/A16: baris atau field bergetar 2 kali (x ±3 px). */
export function getar(el: Element | null | undefined) {
	const m = mesin();
	if (!el || !m || kurangGerak()) return;
	m.gsap.fromTo(
		el,
		{ x: 0 },
		{
			keyframes: { x: [0, -3, 3, -3, 3, 0] },
			duration: dur.cepat * 1.6,
			ease: 'none',
			clearProps: 'transform'
		}
	);
}

/** A9: centang tergambar lewat stroke-dashoffset. */
export const gambarCentang: Action<SVGPathElement, boolean> = (node, aktif) => {
	const panjang = 24;
	node.style.strokeDasharray = `${panjang}`;
	node.style.strokeDashoffset = aktif ? '0' : `${panjang}`;
	let sebelum = aktif;
	return {
		update(a) {
			if (a === sebelum) return;
			sebelum = a;
			const m = mesin();
			if (!m || kurangGerak()) {
				node.style.strokeDashoffset = a ? '0' : `${panjang}`;
				return;
			}
			m.gsap.to(node, { strokeDashoffset: a ? 0 : panjang, duration: dur.cepat, ease: ease.keluar });
		},
		destroy() {
			mesin()?.gsap.killTweensOf(node);
		}
	};
};

/** A8: bar total memantul kecil (y 4 px ke 0) saat item bertambah. */
export function pantul(el: Element | null | undefined) {
	const m = mesin();
	if (!el || !m || kurangGerak()) return;
	m.gsap.fromTo(el, { y: 4 }, { y: 0, duration: dur.sedang, ease: ease.stempel, clearProps: 'transform' });
}

/** A6: kartu ditekan (scale 0,97 ke 1). */
export function tekan(el: Element | null | undefined) {
	const m = mesin();
	if (!el || !m || kurangGerak()) return;
	m.gsap.fromTo(
		el,
		{ scale: 0.97 },
		{ scale: 1, duration: dur.cepat, ease: ease.keluar, clearProps: 'transform' }
	);
}

/** A6: label centang muncul seperti cap. */
export const munculCap: Action<Element> = (node) => {
	const revert = jalankan(
		node,
		({ gsap }) => {
			gsap.from(node, {
				scale: 0.4,
				opacity: 0,
				duration: dur.cepat,
				ease: ease.stempel,
				transformOrigin: '50% 30%'
			});
		},
		() => {}
	);
	return { destroy: revert };
};

/** A12: tiket bergeser ke kanan dan memudar. Selesai saat animasi selesai. */
export function keluarKanan(el: Element | null | undefined): Promise<void> {
	const m = mesin();
	if (!el || !m) return Promise.resolve();
	if (kurangGerak())
		return new Promise((r) => m.gsap.to(el, { opacity: 0, duration: dur.instan, onComplete: () => r() }));
	return new Promise((r) =>
		m.gsap.to(el, { x: 24, opacity: 0, duration: dur.sedang, ease: ease.masuk, onComplete: () => r() })
	);
}

/** A17: toast naik 12 px + fade. */
export const toastMasuk: Action<HTMLElement> = (node) => {
	const revert = jalankan(
		node,
		({ gsap }) => {
			gsap.from(node, {
				y: 12,
				opacity: 0,
				duration: dur.sedang,
				ease: ease.keluar,
				clearProps: 'transform,opacity'
			});
		},
		({ gsap }) => {
			gsap.from(node, { opacity: 0, duration: dur.instan, clearProps: 'opacity' });
		}
	);
	return { destroy: revert };
};

/** Fade 0,2 detik saat konten menggantikan skeleton (tanpa memutar A1 lagi). */
export const fadeMasuk: Action<HTMLElement> = (node) => {
	const revert = jalankan(
		node,
		({ gsap }) => {
			gsap.from(node, { opacity: 0, duration: dur.cepat, clearProps: 'opacity' });
		},
		() => {}
	);
	return { destroy: revert };
};

/** A15: label oranye di rak berayun pelan sekali, lalu tiga centang tergambar satu per satu. */
export const ilustrasi: Action<HTMLElement, { label?: string; centang?: string; kartu?: string }> = (
	node,
	pilih
) => {
	const revert = jalankan(
		node,
		({ gsap }) => {
			const label = pilih?.label ? node.querySelectorAll(pilih.label) : [];
			if (label.length)
				gsap.fromTo(
					label,
					{ rotation: 10 },
					{ rotation: 0, transformOrigin: '50% 0%', duration: 0.8, ease: ease.pegas, delay: 0.2 }
				);
			const kartu = pilih?.kartu ? node.querySelector(pilih.kartu) : null;
			if (kartu) gsap.from(kartu, { y: 8, opacity: 0, duration: dur.sedang, ease: ease.keluar, delay: 0.3 });
			const centang = pilih?.centang ? [...node.querySelectorAll<SVGPathElement>(pilih.centang)] : [];
			centang.forEach((c, i) => {
				gsap.fromTo(
					c,
					{ strokeDasharray: 12, strokeDashoffset: 12 },
					{ strokeDashoffset: 0, duration: dur.cepat, ease: ease.keluar, delay: 0.55 + i * 0.18 }
				);
			});
		},
		() => {},
		{ tunggu: true }
	);
	return { destroy: revert };
};

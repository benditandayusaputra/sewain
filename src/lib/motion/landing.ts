// Gerak halaman depan (MOTION.md bagian 6, L1 sampai L8). Satu-satunya pemakai ScrollTrigger, jadi
// plugin itu dimuat terpisah dan tidak ikut ke layar kerja. Batas 0,5 detik dan 12 px di bagian 2 berlaku
// untuk layar kerja; halaman depan bercerita lewat gulir, tetap hanya transform dan opacity, dan mati
// total saat prefers-reduced-motion (tata letak statis tetap utuh tanpa GSAP).
import { muatGerak } from './inti';
import { ease } from './tokens';

const angka = new Intl.NumberFormat('id-ID');

/**
 * Pasang semua animasi halaman depan di dalam `root`. Elemen ditandai lewat atribut data:
 * data-intro, data-hero(-latar|-isi|-tiket), data-muncul, data-hitung, data-tumbuh, data-pita,
 * data-masalah, data-catatan, data-alur, data-langkah, data-layar, data-cap.
 * Kelas `gerak-tunda` di root (menyembunyikan isi hero sampai intro siap) selalu dilepas.
 */
export function pasangLanding(root: HTMLElement): () => void {
	let bersih = () => {};
	let batal = false;
	const lepas = () => root.classList.remove('gerak-tunda');
	// Kalau GSAP lambat atau gagal, isi hero tetap muncul.
	const cadangan = setTimeout(lepas, 1500);

	Promise.all([muatGerak(), import('gsap/ScrollTrigger')])
		.then(([{ gsap }, { ScrollTrigger }]) => {
			if (batal) return;
			gsap.registerPlugin(ScrollTrigger);
			ScrollTrigger.config({ ignoreMobileResize: true });
			const q = gsap.utils.selector(root);
			const satu = (s: string) => q(s)[0] as HTMLElement | undefined;
			const mm = gsap.matchMedia();

			mm.add(
				{ gerak: '(prefers-reduced-motion: no-preference)', lebar: '(min-width: 1024px)' },
				(ctx) => {
					const { gerak, lebar } = ctx.conditions as { gerak: boolean; lebar: boolean };
					lepas();
					if (!gerak) return;
					const hitungAsli = new Map<HTMLElement, string>();

					// L1: intro hero. Baris judul naik dari balik garis, tiket jatuh, label berayun.
					const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
					intro
						.from(q('[data-intro="kata"]'), { yPercent: 110, duration: 0.9, stagger: 0.12 })
						.from(q('[data-intro="naik"]'), { y: 28, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.35)
						.from(q('[data-intro="tiket"]'), { y: -80, rotation: -10, opacity: 0, duration: 1.1 }, 0.25)
						.from(
							q('[data-intro="tag"]'),
							{ rotation: 26, duration: 1.8, ease: ease.pegas, transformOrigin: '50% 0%' },
							0.9
						)
						.from(
							q('[data-intro="cip"]'),
							{ scale: 0.6, opacity: 0, duration: 0.5, stagger: 0.14, ease: 'back.out(2)' },
							1.1
						);

					// L2: hero menjauh saat digulir. Latar turun pelan, isi naik dan memudar.
					const hero = satu('[data-hero]');
					const lewatHero = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
					gsap.to(q('[data-hero-latar]'), {
						yPercent: 16,
						scale: 1.08,
						ease: 'none',
						scrollTrigger: lewatHero
					});
					gsap.to(q('[data-hero-isi]'), { y: -90, opacity: 0, ease: 'none', scrollTrigger: lewatHero });
					gsap.to(q('[data-hero-tiket]'), { y: -160, rotation: 7, ease: 'none', scrollTrigger: lewatHero });

					// L3: catatan berserakan dirapikan jadi satu tiket.
					const masalah = satu('[data-masalah]');
					const catatan = q('[data-catatan]');
					const tiketRapi = satu('[data-masalah-tiket]');
					if (masalah && tiketRapi && lebar) {
						const pusat = (el: Element) => {
							const r = el.getBoundingClientRect();
							return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
						};
						gsap
							.timeline({
								scrollTrigger: {
									trigger: masalah,
									start: 'top top',
									end: '+=160%',
									pin: true,
									scrub: 0.7,
									invalidateOnRefresh: true
								}
							})
							.from(catatan, {
								y: 160,
								opacity: 0,
								rotation: (i) => (i % 2 ? 14 : -14),
								stagger: 0.12,
								duration: 0.5
							})
							.to({}, { duration: 0.25 })
							.to(catatan, {
								x: (_, el) => pusat(tiketRapi).x - pusat(el).x,
								y: (_, el) => pusat(tiketRapi).y - pusat(el).y,
								rotation: 0,
								scale: 0.3,
								opacity: 0,
								stagger: 0.05,
								duration: 0.55,
								ease: 'power2.in'
							})
							.fromTo(
								tiketRapi,
								{ scale: 0.82, opacity: 0, rotation: -7 },
								{ scale: 1, opacity: 1, rotation: -2, duration: 0.45, ease: 'back.out(1.6)' },
								'-=0.2'
							)
							.from(q('[data-masalah] [data-cap]'), {
								scale: 1.7,
								rotation: -20,
								opacity: 0,
								duration: 0.25,
								ease: ease.stempel
							})
							.from(q('[data-masalah-lanjut]'), { y: 40, opacity: 0, duration: 0.35 }, '<');
					} else if (masalah && tiketRapi) {
						gsap.from(catatan, {
							y: 50,
							opacity: 0,
							rotation: (i) => (i % 2 ? 6 : -6),
							stagger: 0.12,
							duration: 0.7,
							ease: 'power3.out',
							scrollTrigger: { trigger: catatan[0], start: 'top 85%' }
						});
						gsap
							.timeline({ scrollTrigger: { trigger: tiketRapi, start: 'top 80%' } })
							.from(tiketRapi, { y: 50, opacity: 0, rotation: -6, duration: 0.7, ease: 'power3.out' })
							.from(q('[data-masalah] [data-cap]'), {
								scale: 1.7,
								rotation: -20,
								opacity: 0,
								duration: 0.35,
								ease: ease.stempel
							});
					}

					// L4: alur sewa. Desktop: disematkan, layar berganti per langkah, langkah aktif menyala.
					const alur = satu('[data-alur]');
					const langkah = q('[data-langkah]');
					const layar = q('[data-layar]');
					const detail = (i: number, tl?: gsap.core.Timeline) => {
						const el = layar[i];
						const centang = el.querySelectorAll('[data-centang]');
						const cap = el.querySelectorAll('[data-cap]');
						const baris = el.querySelectorAll('[data-baris]');
						const anim = tl ?? gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 70%' } });
						if (baris.length) anim.from(baris, { x: -16, opacity: 0, stagger: 0.08, duration: 0.3 });
						if (centang.length)
							anim.from(centang, { scale: 0, opacity: 0, stagger: 0.08, duration: 0.25, ease: ease.stempel });
						if (cap.length)
							anim.from(cap, { scale: 1.7, rotation: -20, opacity: 0, duration: 0.3, ease: ease.stempel });
						return anim;
					};
					if (alur && lebar && langkah.length === layar.length) {
						alur.classList.add('pin');
						const n = layar.length;
						gsap.set(layar.slice(1), { opacity: 0, y: 70 });
						gsap.set(langkah.slice(1), { opacity: 0.45 });
						const tl = gsap.timeline({
							scrollTrigger: {
								trigger: alur,
								start: 'top top',
								end: () => `+=${(n - 1) * window.innerHeight * 0.95}`,
								pin: true,
								scrub: 0.6,
								invalidateOnRefresh: true,
								snap: { snapTo: 'labels', duration: { min: 0.2, max: 0.6 }, ease: 'power1.inOut' }
							}
						});
						tl.addLabel('l0');
						// Layar pertama sudah terlihat sebelum pin mulai, jadi isinya diputar oleh trigger sendiri.
						detail(0);
						for (let i = 1; i < n; i++) {
							tl.to(layar[i - 1], { opacity: 0, y: -70, scale: 0.96, duration: 0.5 })
								.to(layar[i], { opacity: 1, y: 0, duration: 0.5 }, '<0.15')
								.to(langkah[i - 1], { opacity: 0.45, duration: 0.3 }, '<')
								.to(langkah[i], { opacity: 1, duration: 0.3 }, '<');
							detail(i, tl);
							tl.addLabel(`l${i}`);
						}
						tl.to({}, { duration: 0.3 });
					} else if (alur) {
						for (let i = 0; i < layar.length; i++) {
							gsap.from(layar[i], {
								y: 60,
								opacity: 0,
								duration: 0.8,
								ease: 'power3.out',
								scrollTrigger: { trigger: layar[i], start: 'top 88%' }
							});
							detail(i);
						}
					}

					// L9: dua arah. Booking muncul di HP penyewa, titik sinkron menyeberang, kabar muncul di HP toko.
					const kartuPenyewa = satu('[data-sinkron-penyewa]');
					if (kartuPenyewa)
						gsap
							.timeline({ scrollTrigger: { trigger: kartuPenyewa, start: 'top 75%' } })
							.from(kartuPenyewa, { y: 24, opacity: 0, duration: 0.5, ease: 'power3.out' })
							.fromTo(
								q('[data-sinkron-titik]'),
								{ x: -48, opacity: 0 },
								{ x: 48, opacity: 1, duration: 0.6, ease: 'power2.inOut' }
							)
							.to(q('[data-sinkron-titik]'), { opacity: 0, duration: 0.2 })
							.from(
								q('[data-sinkron-toko]'),
								{ scale: 0.85, opacity: 0, duration: 0.45, ease: 'back.out(1.8)' },
								'-=0.15'
							);

					// L5: blok muncul berkelompok saat masuk layar.
					const muncul = q('[data-muncul]');
					if (muncul.length) gsap.set(muncul, { y: 48, opacity: 0 });
					if (muncul.length)
						ScrollTrigger.batch(muncul, {
							start: 'top 88%',
							once: true,
							onEnter: (el) =>
								gsap.to(el, {
									y: 0,
									opacity: 1,
									duration: 0.9,
									stagger: 0.1,
									ease: 'power3.out',
									overwrite: true
								})
						});

					// L6: angka dihitung naik dan bar kalender tumbuh saat terlihat. Teks akhir dipulihkan saat revert.
					for (const el of q('[data-hitung]') as HTMLElement[]) {
						const akhir = Number(el.dataset.hitung);
						const pola = el.dataset.pola ?? '{}';
						hitungAsli.set(el, el.textContent ?? '');
						const obj = { v: 0 };
						el.textContent = pola.replace('{}', '0');
						gsap.to(obj, {
							v: akhir,
							duration: 1.4,
							ease: 'power2.out',
							scrollTrigger: { trigger: el, start: 'top 90%' },
							onUpdate: () => (el.textContent = pola.replace('{}', angka.format(Math.round(obj.v))))
						});
					}
					for (const grup of q('[data-tumbuh-grup]')) {
						gsap.from(grup.querySelectorAll('[data-tumbuh]'), {
							scaleX: 0,
							transformOrigin: '0% 50%',
							duration: 0.8,
							stagger: 0.06,
							ease: 'power3.out',
							scrollTrigger: { trigger: grup, start: 'top 85%' }
						});
					}

					// L7: pita kode berjalan berlawanan arah mengikuti gulir.
					for (const [i, pita] of q('[data-pita]').entries()) {
						gsap.fromTo(
							pita,
							{ xPercent: i % 2 ? -25 : 0 },
							{
								xPercent: i % 2 ? 0 : -25,
								ease: 'none',
								scrollTrigger: { trigger: pita, start: 'top bottom', end: 'bottom top', scrub: true }
							}
						);
					}

					// L8: ajakan akhir. Latar membesar pelan, judul naik per baris.
					const ajak = satu('[data-ajak]');
					if (ajak) {
						gsap.fromTo(
							q('[data-ajak-latar]'),
							{ scale: 1.18, yPercent: -6 },
							{
								scale: 1,
								yPercent: 0,
								ease: 'none',
								scrollTrigger: { trigger: ajak, start: 'top bottom', end: 'bottom bottom', scrub: true }
							}
						);
						gsap.from(q('[data-ajak] [data-baris-judul]'), {
							yPercent: 110,
							duration: 1,
							stagger: 0.1,
							ease: 'power3.out',
							scrollTrigger: { trigger: ajak, start: 'top 60%' }
						});
					}

					// Font dan foto bisa menggeser posisi; hitung ulang setelah semuanya siap.
					document.fonts?.ready.then(() => ScrollTrigger.refresh());
					return () => {
						alur?.classList.remove('pin');
						for (const [el, teks] of hitungAsli) el.textContent = teks;
					};
				},
				root
			);
			bersih = () => mm.revert();
		})
		.catch(lepas);

	return () => {
		batal = true;
		clearTimeout(cadangan);
		bersih();
	};
}

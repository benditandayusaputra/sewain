<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { pasangLanding } from '$lib/motion';
	import { muat } from '$lib/stores/muat.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { tema } from '$lib/stores/tema.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Alur from '$lib/ui/landing/Alur.svelte';
	import DuaArah from '$lib/ui/landing/DuaArah.svelte';
	import Fitur from '$lib/ui/landing/Fitur.svelte';
	import Logo from '$lib/ui/Logo.svelte';
	import Stempel from '$lib/ui/Stempel.svelte';
	import TombolTema from '$lib/ui/TombolTema.svelte';

	// Halaman depan: memancing penasaran (hero), menunjukkan masalahnya, alur menyewakan, pembeda,
	// lalu ajakan daftar. Yang sudah masuk tetap bisa membaca halaman ini; tombolnya membuka meja sewa (toko) atau Sewaku (penyewa).
	let akar = $state<HTMLElement>();
	let gulir = $state(0);
	let tinggi = $state(800);
	const diAtasHero = $derived(gulir < tinggi - 72);
	const buka = $derived(
		sesi.akun
			? { href: '/hari-ini', teks: 'Buka meja sewa' }
			: sesi.penyewa
				? { href: '/sewa', teks: 'Buka Sewaku' }
				: null
	);
	// Bagian yang selalu gelap: scheme-dark saja tidak cukup karena build mengubah light-dark() jadi
	// variabel yang dihitung di :root. data-gaya-mini={tema.gaya} membuat token gaya aktif dihitung ulang di elemen itu.

	onMount(() => (akar ? pasangLanding(akar) : undefined));

	function coba() {
		if (!sesi.masukContoh()) return;
		muat.picu();
		toast.tampil('Masuk ke toko demo Rana Kamera.', 'ok');
		goto('/hari-ini');
	}

	function cobaPenyewa() {
		if (!sesi.masukPenyewaContoh()) return;
		toast.tampil('Masuk sebagai Dimas, penyewa di Rana Kamera.', 'ok');
		goto('/sewa');
	}

	// Hero: dua pintu yang setara, satu untuk tiap sisi.
	const PERAN = [
		{ ikon: 'meja', judul: 'Punya toko rental?', ket: 'Coba dengan data contoh Rana Kamera', aksi: coba },
		{ ikon: 'kamera', judul: 'Mau sewa kamera?', ket: 'Coba sebagai penyewa, akun Dimas', aksi: cobaPenyewa }
	] as const;

	const CATATAN = [
		{
			tanda: 'Dobel',
			merah: false,
			isi: 'CAM-01 dipesan dua orang untuk Sabtu yang sama.',
			posisi: 'left: 0%; top: 2%; rotate: -5deg'
		},
		{
			tanda: 'Kurang 1',
			merah: true,
			isi: 'Baterai keluar 2, pulang 1. Ketahuan seminggu kemudian.',
			posisi: 'right: 2%; top: 0%; rotate: 4deg'
		},
		{
			tanda: 'Terselip',
			merah: false,
			isi: 'KTP penyewa di laci. Penyewanya sudah pulang.',
			posisi: 'left: 6%; bottom: 4%; rotate: 3deg'
		},
		{
			tanda: 'Lupa ditagih',
			merah: true,
			isi: 'Telat 2 jam. Sungkan menagih belakangan.',
			posisi: 'right: 0%; bottom: 8%; rotate: -4deg'
		},
		{
			tanda: 'Balik modal?',
			merah: false,
			isi: 'Lensa 50mm ini sudah untung belum, ya?',
			posisi: 'left: 38%; top: 6%; rotate: 2deg'
		}
	];
	const PITA = [
		'SW-1207 · CAM-02 · TELAT 2 J 10 M · DENDA RP 30.000 · GANTI BATERAI RP 75.000 · LUNAS · KTP DIKEMBALIKAN ·',
		'PILIH UNIT · BUAT TIKET · SERAHKAN · TERIMA · TAGIH · CAP LUNAS · KIRIM NOTA · BALIK MODAL ·'
	];
</script>

<svelte:head><title>Sewain · sewa kamera, toko dan penyewa saling tahu</title></svelte:head>
<svelte:window bind:scrollY={gulir} bind:innerHeight={tinggi} />

<div bind:this={akar} class="gerak-tunda">
	<a
		href="#isi"
		class="sr-only-focusable fixed top-2 left-2 z-50 rounded-md bg-sf px-3 py-2 text-label font-semibold text-tx"
	>
		Lewati ke konten
	</a>

	<header
		class="fixed inset-x-0 top-0 z-40 {diAtasHero ? 'scheme-dark' : ''}"
		data-gaya-mini={diAtasHero ? tema.gaya : undefined}
	>
		<div
			aria-hidden="true"
			class="material-panel absolute inset-0 border-b border-ln transition-opacity duration-300 motion-reduce:transition-none {diAtasHero
				? 'opacity-0'
				: 'opacity-100'}"
		></div>
		<div class="relative mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-4 sm:px-8 lg:px-12">
			<a href="/" aria-label="Sewain, halaman depan" class="mr-auto text-tx no-underline">
				<Logo ukuran={28} teks={20} />
			</a>
			<nav aria-label="Bagian halaman" class="hidden items-center gap-1 lg:flex">
				{#each [['#masalah', 'Masalahnya'], ['#alur', 'Cara menyewakan'], ['#dua-arah', 'Untuk penyewa'], ['#fitur', 'Fitur']] as [href, teks] (href)}
					<a
						{href}
						class="rounded-md px-3 py-2 text-kecil font-semibold text-tx-2 no-underline hover:text-tx"
					>
						{teks}
					</a>
				{/each}
			</nav>
			<TombolTema />
			{#if buka}
				<Button href={buka.href} ukuran="sedang">{buka.teks}</Button>
			{:else}
				<a
					href="/masuk"
					class="rounded-md px-2.5 py-2 text-kecil font-semibold text-tx no-underline hover:underline"
				>
					Masuk
				</a>
				<span class="hidden sm:block"><Button ukuran="sedang" href="#coba">Coba demo</Button></span>
			{/if}
		</div>
	</header>

	<main id="isi" tabindex="-1" class="outline-none">
		<!-- ───────── Hero: rasa penasaran ───────── -->
		<section
			data-hero
			data-gaya-mini={tema.gaya}
			aria-labelledby="judul-hero"
			class="butir relative isolate flex min-h-svh flex-col overflow-hidden bg-bg scheme-dark"
		>
			<div aria-hidden="true" class="absolute inset-0 -z-10">
				<img
					data-hero-latar
					src="/foto/landing/lensa.webp"
					alt=""
					fetchpriority="high"
					decoding="async"
					class="size-full object-cover object-[70%_50%] opacity-70"
				/>
				<div
					class="absolute inset-0 bg-[linear-gradient(100deg,var(--bg)_12%,color-mix(in_oklab,var(--bg)_72%,transparent)_48%,transparent_85%)]"
				></div>
				<div
					class="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_bottom,transparent,var(--bg))]"
				></div>
			</div>

			<div
				class="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-12 px-5 pt-28 pb-24 sm:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:px-12 lg:pt-24"
			>
				<div data-hero-isi class="flex flex-col items-start gap-6">
					<span data-intro="naik">
						<Stempel putar={-4} ukuran={11}>Untuk toko rental kamera dan penyewanya</Stempel>
					</span>
					<h1 id="judul-hero" class="m-0 text-raksasa text-tx">
						<span class="kata"><span data-intro="kata" class="inline-block">Toko tahu.</span></span>
						<br />
						<span class="kata">
							<span data-intro="kata" class="inline-block text-tx-2">Penyewa juga.</span>
						</span>
					</h1>
					<p data-intro="naik" class="m-0 max-w-[520px] text-pengantar text-tx-2">
						Jam balik, baterai yang ikut, jaminan, sampai dendanya. Sewain mencatatnya di meja toko dan
						mengingatkannya di HP penyewa, dari satu tiket yang sama.
					</p>
					{#if buka}
						<div data-intro="naik">
							<Button href={buka.href}>{buka.teks} <Ikon nama="kanan" ukuran={18} /></Button>
						</div>
					{:else}
						<div
							id="coba"
							data-intro="naik"
							role="group"
							aria-labelledby="judul-coba"
							class="flex w-full max-w-[560px] scroll-mt-24 flex-col gap-3"
						>
							<p id="judul-coba" class="m-0 font-mono text-mikro tracking-caps text-mu uppercase">
								Coba tanpa daftar, pilih peranmu
							</p>
							<div class="grid gap-3 sm:grid-cols-2">
								{#each PERAN as p (p.ikon)}
									<button
										type="button"
										onclick={p.aksi}
										class="flex min-h-[76px] items-center gap-3 rounded-xl border border-ln-2 bg-sf p-3.5 text-left hover:bg-slot"
									>
										<span
											aria-hidden="true"
											class="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-pri text-tx"
										>
											<Ikon nama={p.ikon} ukuran={19} />
										</span>
										<span class="flex min-w-0 flex-1 flex-col gap-0.5">
											<span class="text-sedang font-bold text-tx">{p.judul}</span>
											<span class="text-kecil text-tx-2">{p.ket}</span>
										</span>
										<Ikon nama="kanan" ukuran={18} />
									</button>
								{/each}
							</div>
						</div>
					{/if}
				</div>

				<!-- Satu sewa dari dua sisi: tiket di meja toko, kabar di HP penyewa -->
				<div
					data-hero-tiket
					aria-hidden="true"
					class="relative mx-auto mt-8 mb-32 w-full max-w-[380px] lg:mt-0 lg:mr-0 lg:mb-24"
				>
					<span
						data-intro="naik"
						class="absolute -top-8 left-1 font-mono text-mikro tracking-caps text-mu uppercase"
					>
						Meja Rana Kamera
					</span>
					<div data-intro="tiket" class="relative rotate-[-3deg]">
						<article
							class="relative rounded-xl border border-late-line bg-sf shadow-[0_50px_90px_-40px_color-mix(in_oklab,var(--bg)_90%,transparent)]"
							style="--sobek: var(--late-line); --lubang: var(--bg)"
						>
							<div class="flex flex-col gap-4 p-5">
								<div class="flex items-center justify-between">
									<span class="font-mono text-label text-mu">SW-1207</span>
									<span
										class="rounded-xs border-[1.5px] border-late px-1.5 py-0.5 font-mono text-mikro font-semibold tracking-caps text-late-ink uppercase"
										style="rotate: -4deg"
									>
										Telat 2 j 10 m
									</span>
								</div>
								<div class="flex items-center gap-3.5">
									<Foto
										src="/foto/unit/cam-02-1.webp"
										alt=""
										lazy={false}
										sizes="72px"
										class="size-[72px] shrink-0 rounded-lg"
									/>
									<div class="min-w-0">
										<p class="m-0 text-judul font-semibold text-tx">Sony A6400 #2</p>
										<p class="m-0 text-kecil text-mu">Dimas · janji balik 16.45</p>
									</div>
								</div>
								<ul class="m-0 flex list-none flex-col gap-1.5 p-0 font-mono text-ket">
									<li class="flex justify-between rounded-md bg-late-soft px-2.5 py-1.5 text-late-ink">
										<span>Baterai NP-FW50</span><span>1/2</span>
									</li>
									<li class="flex justify-between px-2.5 text-tx-2">
										<span>Charger baterai</span><span>1/1</span>
									</li>
									<li class="flex justify-between px-2.5 text-tx-2">
										<span>SanDisk 64 GB</span><span>1/1</span>
									</li>
								</ul>
							</div>
							<div class="sobekan"></div>
							<div class="flex items-center justify-between p-5">
								<span class="text-kecil text-mu">Tagihan</span>
								<span class="font-mono text-besar font-semibold text-tx">Rp 105.000</span>
							</div>
						</article>
						<!-- Label gantung kode unit, terikat tali di bawah tiket -->
						<div data-intro="tag" class="absolute top-full left-12 flex flex-col items-center">
							<span class="h-9 w-px bg-string"></span>
							<span
								class="relative -mt-px bg-pri-btn px-1.5 pt-5 pb-3 font-mono text-label font-semibold text-on-pri [writing-mode:vertical-rl]"
								style="border-radius: var(--r-xs) var(--r-xs) var(--r-lg) var(--r-lg)"
							>
								<span class="absolute top-1.5 left-1/2 size-2 -translate-x-1/2 rounded-full bg-bg"
								></span>CAM-02
							</span>
						</div>
						<span
							data-intro="cip"
							class="absolute top-[38%] -left-2 rounded-tag bg-late px-3 py-1.5 font-mono text-ket font-semibold text-on-late sm:-left-12"
						>
							+ Rp 30.000 telat
						</span>
						<span
							data-intro="cip"
							class="absolute -right-1 bottom-[30%] rounded-tag bg-late px-3 py-1.5 font-mono text-ket font-semibold text-on-late sm:-right-10"
						>
							+ Rp 75.000 baterai
						</span>
					</div>
					<!-- Kabar yang sama di HP penyewa (teks mengikuti kartu telat di Sewaku) -->
					<div
						data-intro="cip"
						class="absolute top-full right-0 mt-6 w-[min(272px,72%)] rotate-[2deg] rounded-xl border border-ln-2 bg-sf p-3.5 shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--bg)_90%,transparent)] sm:-right-8"
					>
						<div class="flex items-center gap-2">
							<span class="flex size-6 items-center justify-center rounded-md bg-slot text-tx">
								<Ikon nama="lonceng" ukuran={14} />
							</span>
							<span class="font-mono text-mikro tracking-caps text-mu uppercase">Sewaku · HP Dimas</span>
							<span class="ml-auto font-mono text-mikro text-mu">18.55</span>
						</div>
						<p class="m-0 mt-2 text-ket font-semibold text-late-ink">
							<span class="font-mono">SW-1207</span> lewat jam balik
						</p>
						<p class="m-0 mt-0.5 text-ket text-tx-2">
							Telat <span class="font-mono">2 j 10 m</span>, denda saat ini
							<span class="font-mono">Rp 30.000</span>. Cek sebelum berangkat: baterai ×2.
						</p>
					</div>
				</div>
			</div>

			<a
				href="#masalah"
				data-intro="naik"
				class="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-mikro tracking-caps text-mu uppercase no-underline sm:flex"
			>
				Gulir pelan-pelan
				<span class="gulir-isyarat block h-10 w-px bg-ln-2"></span>
			</a>
		</section>

		<!-- ───────── 01 Masalah: catatan berserakan jadi satu tiket ───────── -->
		<section
			id="masalah"
			data-masalah
			aria-labelledby="judul-masalah"
			class="relative scroll-mt-16 overflow-x-clip bg-bg lg:h-svh"
		>
			<div aria-hidden="true" class="tepi-sobek absolute inset-x-0 -top-3"></div>
			<div
				class="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:h-full lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:px-12 lg:pt-16 lg:pb-0"
			>
				<div class="flex flex-col gap-4">
					<p class="label-seksi m-0">01 · Masalahnya</p>
					<h2 id="judul-masalah" class="m-0 text-layar text-tx">
						Buku nota itu sabar. Tapi tidak pernah mengingatkan.
					</h2>
					<p class="m-0 max-w-[460px] text-pengantar text-tx-2">
						Barang keluar dicatat di buku, janji balik di chat, jaminan di laci. Lalu suatu sore, semuanya
						terjadi bersamaan.
					</p>
					<p data-masalah-lanjut class="m-0 max-w-[460px] border-l-2 border-pri pl-4 text-isi text-tx">
						Sewain merapikan semuanya jadi <strong>satu tiket per sewa</strong>: unit, tanggal, komponen,
						jaminan, dan uangnya. Tidak ada lagi yang diingat-ingat sendiri.
					</p>
				</div>

				<div class="relative lg:h-[min(560px,calc(100svh-120px))]">
					<ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:block">
						<li
							data-catatan
							class="catatan w-[min(100%,240px)] justify-self-center lg:absolute lg:w-[200px]"
							style="left: 24%; bottom: 0%; rotate: -7deg"
						>
							<figure
								class="m-0 rounded-sm bg-sf p-2 pb-1 shadow-[0_20px_40px_-20px_color-mix(in_oklab,var(--tx)_50%,transparent)]"
							>
								<img
									src="/foto/landing/nota.webp"
									srcset="/foto/landing/nota-480.webp 480w, /foto/landing/nota.webp 1200w"
									sizes="200px"
									alt="Nota tulis tangan lama di atas meja kayu"
									loading="lazy"
									decoding="async"
									class="block aspect-[4/5] w-full rounded-xs object-cover sepia-[.25]"
								/>
								<figcaption class="py-1.5 text-center font-mono text-mikro tracking-caps text-mu uppercase">
									Nota lama
								</figcaption>
							</figure>
						</li>
						{#each CATATAN as c (c.tanda)}
							<li
								data-catatan
								class="catatan relative rounded-sm border border-ln bg-sf px-4 pt-5 pb-4 shadow-[0_20px_40px_-24px_color-mix(in_oklab,var(--tx)_45%,transparent)] lg:absolute lg:w-[230px]"
								style={c.posisi}
							>
								<span
									aria-hidden="true"
									class="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 rotate-2 bg-nav-tag opacity-80"
								></span>
								<p
									class="m-0 font-mono text-seksi font-semibold tracking-caps uppercase {c.merah
										? 'text-late-ink'
										: 'text-mu'}"
								>
									{c.tanda}
								</p>
								<p class="m-0 mt-1.5 text-kecil text-tx">{c.isi}</p>
							</li>
						{/each}
					</ul>

					<div
						data-masalah-tiket
						class="relative z-10 mx-auto mt-8 w-full max-w-[340px] lg:absolute lg:top-1/2 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2 lg:-translate-y-1/2"
					>
						<article
							class="relative rotate-[-2deg] rounded-xl border border-ln bg-sf shadow-[0_40px_80px_-30px_color-mix(in_oklab,var(--tx)_55%,transparent)]"
							style="--lubang: var(--bg)"
							aria-label="Contoh tiket sewa SW-1218"
						>
							<div class="flex flex-col gap-3 p-5">
								<div class="flex items-center justify-between">
									<span class="font-mono text-label text-mu">SW-1218</span>
									<span data-cap><Stempel putar={-8} ukuran={11}>Tercatat</Stempel></span>
								</div>
								<p class="m-0 text-judul font-semibold text-tx">Rara · X-T30 #2 + Rode Wireless GO</p>
								<dl class="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-ket">
									<dt class="text-mu">Ambil</dt>
									<dd class="m-0 text-right font-mono text-tx">Kam, 10 Des · 10.00</dd>
									<dt class="text-mu">Balik</dt>
									<dd class="m-0 text-right font-mono text-tx">Sab, 12 Des · 17.00</dd>
									<dt class="text-mu">Jaminan</dt>
									<dd class="m-0 text-right font-mono text-tx">KTM a.n. Rara</dd>
									<dt class="text-mu">Komponen</dt>
									<dd class="m-0 text-right font-mono text-tx">dicek saat keluar</dd>
								</dl>
							</div>
							<div class="sobekan"></div>
							<div class="flex items-center justify-between px-5 py-4">
								<span class="text-kecil text-mu">Total 2 hari</span>
								<span class="font-mono text-besar font-semibold text-tx">Rp 300.000</span>
							</div>
						</article>
					</div>
				</div>
			</div>
		</section>

		<!-- ───────── 02 Alur menyewakan ───────── -->
		<Alur />

		<!-- ───────── 03 Dua arah ───────── -->
		<DuaArah oncoba={cobaPenyewa} />

		<!-- ───────── 04 Pembeda ───────── -->
		<Fitur />

		<!-- ───────── Pita kode ───────── -->
		<div
			aria-hidden="true"
			data-gaya-mini={tema.gaya}
			class="overflow-hidden border-y border-ln bg-bg py-8 scheme-dark lg:py-12"
		>
			{#each PITA as p, i (p)}
				<div
					data-pita
					class="flex w-max gap-8 font-mono text-layar font-medium whitespace-nowrap {i
						? 'text-mu'
						: 'text-tx'}"
				>
					<span>{p}</span><span>{p}</span><span>{p}</span>
				</div>
			{/each}
		</div>

		<!-- ───────── Ajakan akhir ───────── -->
		<section
			data-ajak
			data-gaya-mini={tema.gaya}
			aria-labelledby="judul-ajak"
			class="butir relative isolate flex min-h-[88svh] items-end overflow-hidden bg-bg scheme-dark"
		>
			<div aria-hidden="true" class="absolute inset-0 -z-10">
				<img
					data-ajak-latar
					src="/foto/landing/senja.webp"
					alt=""
					loading="lazy"
					decoding="async"
					class="size-full object-cover object-[60%_50%]"
				/>
				<div
					class="absolute inset-0 bg-[linear-gradient(to_top,var(--bg)_6%,color-mix(in_oklab,var(--bg)_70%,transparent)_45%,color-mix(in_oklab,var(--bg)_25%,transparent))]"
				></div>
			</div>
			<div
				class="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-6 px-5 pt-40 pb-20 sm:px-8 lg:px-12 lg:pb-28"
			>
				<p class="label-seksi m-0">Siap buka meja?</p>
				<h2 id="judul-ajak" class="m-0 text-raksasa text-tx">
					<span class="kata"><span data-baris-judul class="inline-block">Tutup buku notanya.</span></span><br
					/><span class="kata"><span data-baris-judul class="inline-block">Buka meja sewamu.</span></span>
				</h2>
				<p class="m-0 max-w-[520px] text-pengantar text-tx-2">
					Daftarkan toko dalam dua langkah, atau coba dulu dengan toko demo Rana Kamera. Semua data tersimpan
					di browser kamu.
				</p>
				<div class="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
					{#if buka}
						<Button href={buka.href}>{buka.teks} <Ikon nama="kanan" ukuran={18} /></Button>
					{:else}
						<Button href="/daftar">Daftarkan toko <Ikon nama="kanan" ukuran={18} /></Button>
						<Button varian="sekunder" onclick={coba}>Coba dengan data contoh</Button>
					{/if}
				</div>
				<p class="m-0 text-kecil text-tx-2">
					Kamu penyewa? <a href="/daftar/penyewa" class="font-semibold text-link">Daftar sebagai penyewa</a> untuk
					booking dan pengingat jam balik.
				</p>
			</div>
		</section>
	</main>

	<footer class="border-t border-ln bg-board">
		<div
			class="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-start lg:justify-between lg:px-12"
		>
			<div class="flex max-w-[420px] flex-col gap-2">
				<Logo />
				<p class="m-0 text-kecil text-tx-2">
					Meja sewa kamera untuk toko rental dan penyewanya. Dibuat untuk AXIS 2026, Kategori A.
				</p>
				<p class="m-0 text-ket text-mu">
					Foto latar dari Unsplash: Egor Komarov, Annie Spratt, Jeff Hopper, dan Roger Erdvig.
				</p>
			</div>
			<nav aria-label="Tautan bawah">
				<ul class="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-kecil font-semibold">
					<li><a href="/masuk" class="text-link">Masuk</a></li>
					<li><a href="/daftar" class="text-link">Daftarkan toko</a></li>
					<li><a href="/tentang" class="text-link">Tentang dan kredit foto</a></li>
				</ul>
			</nav>
		</div>
	</footer>
</div>

<style>
	/* Baris judul naik dari balik garis (L1, L8). Ruang bawah supaya huruf berekor tidak terpotong. */
	.kata {
		display: inline-block;
		overflow: hidden;
		vertical-align: top;
		padding-bottom: 0.1em;
		margin-bottom: -0.1em;
	}
	/* Isi hero disembunyikan sampai intro siap, hanya bila gerak aktif (dilepas paling lambat 1,5 detik). */
	@media (prefers-reduced-motion: no-preference) {
		:global(.gerak-tunda [data-intro]) {
			opacity: 0;
		}
		.gulir-isyarat {
			transform-origin: top;
			animation: isyarat 2.2s ease-in-out infinite;
		}
	}
	@keyframes isyarat {
		0% {
			transform: scaleY(0);
		}
		50% {
			transform: scaleY(1);
			opacity: 1;
		}
		100% {
			transform: scaleY(1);
			opacity: 0;
		}
	}
	/* Butiran film di atas foto gelap. */
	.butir::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		pointer-events: none;
		opacity: 0.1;
		mix-blend-mode: overlay;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
	}
	/* Tepi atas seperti tiket yang disobek dari bonggolnya. */
	.tepi-sobek {
		height: 12px;
		background: var(--bg);
		mask: radial-gradient(circle at 50% 0, transparent 6px, black 6.5px) 0 0 / 20px 12px repeat-x;
	}
	/* Posisi dan kemiringan catatan (atribut style) hanya berlaku di meja desktop. */
	@media (max-width: 1023px) {
		.catatan {
			inset: auto !important;
			rotate: none !important;
		}
	}
</style>

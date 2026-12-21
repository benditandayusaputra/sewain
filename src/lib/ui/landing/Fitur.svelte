<script lang="ts">
	import { onMount } from 'svelte';
	import { isiBar } from '$lib/motion';
	import { tema } from '$lib/stores/tema.svelte';
	import { bendaUnit } from '$lib/tiga/jenis';
	import Ikon from '../Ikon.svelte';
	import Stempel from '../Stempel.svelte';
	import Penampil3D from '../tiga/Penampil3D.svelte';

	// Halaman depan, bagian 03: pembeda Sewain (PRD bagian 4). Angka balik modal sama dengan data contoh.
	const MODAL = [
		{ kode: 'LNS-02', nama: 'Lensa 50mm', persen: 91 },
		{ kode: 'CAM-02', nama: 'A6400 #2', persen: 84 },
		{ kode: 'GMB-01', nama: 'Osmo Pocket 3', persen: 47 },
		{ kode: 'AUD-01', nama: 'Rode Wireless GO', persen: 22 }
	];
	// Kalender rak mini, 10 hari. Kolom ke-4 adalah hari ini.
	type Bar = { mulai: number; lama: number; jenis: 'luar' | 'pesan' | 'telat' | 'paket' };
	const KALENDER: { kode: string; bar: Bar[] }[] = [
		{
			kode: 'CAM-01',
			bar: [
				{ mulai: 0, lama: 3, jenis: 'luar' },
				{ mulai: 6, lama: 2, jenis: 'pesan' }
			]
		},
		{
			kode: 'CAM-02',
			bar: [
				{ mulai: 1, lama: 3, jenis: 'telat' },
				{ mulai: 7, lama: 3, jenis: 'pesan' }
			]
		},
		{ kode: 'CAM-04', bar: [{ mulai: 4, lama: 2, jenis: 'pesan' }] },
		{ kode: 'GMB-01', bar: [{ mulai: 2, lama: 4, jenis: 'paket' }] },
		{ kode: 'AUD-01', bar: [{ mulai: 2, lama: 4, jenis: 'luar' }] }
	];
	const GAYA_BAR = {
		luar: 'bg-rent',
		pesan: 'border-[1.5px] border-dashed border-book bg-sf',
		telat: 'bg-late',
		paket: 'bg-hatch'
	};
	const LEGENDA = [
		{ jenis: 'luar', teks: 'Di luar' },
		{ jenis: 'pesan', teks: 'Dipesan' },
		{ jenis: 'telat', teks: 'Belum kembali' },
		{ jenis: 'paket', teks: 'Tertahan paket' }
	] as const;
	const HARI_INI = 3;

	const benda = [bendaUnit({ nama: 'Fujifilm X-T30 #2', rak: 'kamera' })];

	// three.js baru dimuat saat kartu 3D mendekati layar.
	let slot3d = $state<HTMLElement>();
	let tampil3d = $state(false);
	onMount(() => {
		if (!slot3d || typeof IntersectionObserver !== 'function') return void (tampil3d = true);
		const io = new IntersectionObserver(
			(e) => {
				if (!e.some((x) => x.isIntersecting)) return;
				tampil3d = true;
				io.disconnect();
			},
			{ rootMargin: '300px' }
		);
		io.observe(slot3d);
		return () => io.disconnect();
	});
</script>

<section id="fitur" aria-labelledby="judul-fitur" class="relative scroll-mt-16 bg-bg">
	<div class="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
		<div data-muncul class="max-w-[640px]">
			<p class="label-seksi m-0">03 · Yang buku nota tidak bisa</p>
			<h2 id="judul-fitur" class="m-0 mt-3 text-layar text-tx">
				Hal-hal yang selama ini kamu ingat sendiri.
			</h2>
		</div>

		<ul class="m-0 mt-12 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
			<!-- Kelengkapan per komponen: foto knolling, label centang di atasnya -->
			<li
				data-muncul
				data-gaya-mini={tema.gaya}
				class="relative min-h-[420px] overflow-hidden rounded-xl border border-ln scheme-dark md:col-span-2 lg:col-span-4"
			>
				<img
					src="/foto/landing/knolling.webp"
					srcset="/foto/landing/knolling-480.webp 480w, /foto/landing/knolling.webp 1600w"
					sizes="(min-width: 1024px) 760px, 100vw"
					alt="Kamera, lensa, baterai, charger, dan tas yang ditata rapi di lantai kayu"
					loading="lazy"
					decoding="async"
					class="absolute inset-0 size-full object-cover"
				/>
				<div
					aria-hidden="true"
					class="absolute inset-0 bg-[linear-gradient(to_top,var(--bg)_8%,color-mix(in_oklab,var(--bg)_55%,transparent)_45%,transparent_75%)]"
				></div>
				<div aria-hidden="true" class="absolute inset-x-5 top-5 flex flex-wrap gap-2">
					{#each ['Bodi', 'Baterai ×2', 'Charger', 'SD 64 GB', 'Strap', 'Tas'] as k (k)}
						<span
							class="flex items-center gap-1.5 rounded-tag bg-sf py-1 pr-3 pl-2 font-mono text-ket font-medium text-tx"
						>
							<span class="text-ok"><Ikon nama="centang" ukuran={13} /></span>{k}
						</span>
					{/each}
				</div>
				<div class="relative flex h-full flex-col justify-end p-6 lg:p-8">
					<h3 class="m-0 font-display text-h1 text-tx">Kelengkapan per komponen</h3>
					<p class="m-0 mt-2 max-w-[460px] text-isi text-tx-2">
						Setiap unit punya daftar isi. Dicek saat keluar dan saat kembali, jadi baterai yang tertinggal
						ketahuan di meja, bukan seminggu kemudian.
					</p>
				</div>
			</li>

			<!-- Hari ini dalam satu kalimat -->
			<li
				data-muncul
				class="flex flex-col justify-between gap-6 rounded-xl border border-ln bg-sf p-6 lg:col-span-2"
			>
				<div>
					<p class="label-seksi m-0">Untuk petugas di meja</p>
					<h3 class="m-0 mt-2 font-display text-h2 text-tx">Hari ini, dalam satu kalimat</h3>
				</div>
				<p class="m-0 font-display text-h1 text-tx">
					3 barang kembali hari ini,
					<span class="relative inline-block text-late-ink">
						1 belum datang.<span
							data-tumbuh-grup
							aria-hidden="true"
							class="absolute inset-x-0 -bottom-0.5 block h-[3px]"
						>
							<span data-tumbuh class="block size-full rounded-full bg-late"></span>
						</span>
					</span>
				</p>
				<p class="m-0 text-kecil text-mu">Tiket telat selalu merah dan selalu di paling atas.</p>
			</li>

			<!-- Kalender rak -->
			<li data-muncul class="flex flex-col gap-5 rounded-xl border border-ln bg-sf p-6 lg:col-span-3">
				<div>
					<p class="label-seksi m-0">Untuk pemilik</p>
					<h3 class="m-0 mt-2 font-display text-h2 text-tx">Kalender rak per unit</h3>
					<p class="m-0 mt-1.5 text-kecil text-mu">Sepuluh hari ke depan, semua unit, sekali lihat.</p>
				</div>
				<div
					role="img"
					aria-label="Contoh kalender rak lima unit selama sepuluh hari: CAM-02 belum kembali, GMB-01 tertahan Paket Vlog, sisanya di luar atau dipesan."
					data-tumbuh-grup
					class="flex flex-col gap-1.5"
				>
					{#each KALENDER as baris (baris.kode)}
						<div class="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-2">
							<span class="font-mono text-ket text-mu">{baris.kode}</span>
							<div class="relative h-7 rounded-sm bg-sf-2">
								<span
									class="absolute inset-y-0 border-x border-pri bg-today"
									style="left: {HARI_INI * 10}%; width: 10%"
								></span>
								{#each baris.bar as b (b.mulai)}
									<span
										data-tumbuh
										class="absolute inset-y-1 rounded-sm {GAYA_BAR[b.jenis]}"
										style="left: calc({b.mulai * 10}% + 2px); width: calc({b.lama * 10}% - 4px)"
									></span>
								{/each}
							</div>
						</div>
					{/each}
				</div>
				<ul class="m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0">
					{#each LEGENDA as l (l.jenis)}
						<li class="flex items-center gap-1.5 text-ket text-tx-2">
							<span aria-hidden="true" class="inline-block h-2.5 w-5 rounded-xs {GAYA_BAR[l.jenis]}"
							></span>{l.teks}
						</li>
					{/each}
				</ul>
			</li>

			<!-- Balik modal -->
			<li data-muncul class="flex flex-col gap-5 rounded-xl border border-ln bg-sf p-6 lg:col-span-3">
				<div>
					<p class="label-seksi m-0">Uang</p>
					<h3 class="m-0 mt-2 font-display text-h2 text-tx">Balik modal per unit</h3>
					<p class="m-0 mt-1.5 text-kecil text-mu">
						Pendapatan sewa dibanding harga beli, jadi kamu tahu unit mana yang paling bekerja.
					</p>
				</div>
				<ul class="m-0 flex list-none flex-col gap-3.5 p-0">
					{#each MODAL as u (u.kode)}
						<li class="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1.5">
							<span class="truncate text-kecil text-tx">
								<span class="font-mono text-mu">{u.kode}</span>
								{u.nama}
							</span>
							<span
								class="font-mono text-judul font-semibold text-tx"
								data-hitung={u.persen}
								data-pola="{'{}'}%"
							>
								{u.persen}%
							</span>
							<span aria-hidden="true" class="col-span-2 block h-2 overflow-hidden rounded-full bg-slot">
								<span use:isiBar={u.persen} class="block h-full w-full rounded-full bg-pri"></span>
							</span>
						</li>
					{/each}
				</ul>
			</li>

			<!-- 3D -->
			<li
				data-muncul
				class="flex flex-col gap-4 rounded-xl border border-ln bg-sf p-6 md:col-span-2 lg:col-span-4"
			>
				<div class="flex flex-wrap items-end justify-between gap-3">
					<div>
						<p class="label-seksi m-0">Katalog</p>
						<h3 class="m-0 mt-2 font-display text-h2 text-tx">Lihat barang dari semua sisi</h3>
					</div>
					<p class="m-0 max-w-[300px] text-kecil text-mu">
						Model 3D tiap unit, lengkap dengan label kode seperti di rak toko. Coba seret.
					</p>
				</div>
				<div bind:this={slot3d} class="h-[300px] sm:h-[360px]">
					{#if tampil3d}
						<Penampil3D
							{benda}
							kode="CAM-04"
							label="Model 3D Fujifilm X-T30 nomor 2 dengan label CAM-04"
							foto="/foto/unit/cam-04-1.webp"
							class="size-full"
						/>
					{:else}
						<div class="skeleton size-full rounded-lg" aria-hidden="true"></div>
					{/if}
				</div>
			</li>

			<!-- Paket dan jaminan -->
			<li class="flex flex-col gap-4 md:col-span-2 lg:col-span-2">
				<div data-muncul class="flex flex-1 flex-col gap-4 rounded-xl border border-ln bg-sf p-6">
					<div>
						<p class="label-seksi m-0">Paket</p>
						<h3 class="m-0 mt-2 font-display text-h2 text-tx">Paket yang tahu isinya</h3>
					</div>
					<div class="flex flex-col gap-1.5 font-mono text-ket">
						<span class="flex justify-between rounded-md bg-sf-2 px-2.5 py-1.5 text-tx">
							<span>GMB-01 Osmo Pocket 3</span><span class="text-ok">di rak</span>
						</span>
						<span class="flex justify-between rounded-md bg-sf-2 px-2.5 py-1.5 text-tx">
							<span>AUD-01 Rode Wireless GO</span><span class="text-tx-2">di luar</span>
						</span>
						<span class="flex justify-between rounded-md bg-hatch px-2.5 py-1.5">
							<span class="rounded-xs bg-sf px-1 text-tx">PKT-01 Paket Vlog</span><span
								class="rounded-xs bg-sf px-1 text-tx"
							>
								tidak bisa
							</span>
						</span>
					</div>
					<p class="m-0 text-kecil text-mu">
						Satu isi keluar, paketnya ikut nonaktif, lengkap dengan alasannya.
					</p>
				</div>
				<div data-muncul class="flex flex-col gap-3 rounded-xl border border-ln bg-sf p-6">
					<p class="label-seksi m-0">Jaminan</p>
					<h3 class="m-0 font-display text-h2 text-tx">KTP tidak lagi terselip</h3>
					<div class="flex items-center gap-3 rounded-lg border border-ln bg-sf-2 p-3">
						<span
							class="flex h-9 w-12 items-center justify-center rounded-sm bg-slot-2 font-mono text-ket font-semibold text-tx"
						>
							KTP
						</span>
						<span class="min-w-0 flex-1 truncate text-kecil text-tx">
							Dimas · <span class="font-mono text-mu">SW-1207</span>
						</span>
						<Stempel warna="ok" putar={-8} ukuran={10}>Kembali</Stempel>
					</div>
				</div>
			</li>
		</ul>
	</div>
</section>

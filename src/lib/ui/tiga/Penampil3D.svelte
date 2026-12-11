<script lang="ts">
	import { onMount } from 'svelte';
	import { tema } from '$lib/stores/tema.svelte';
	import type { Benda } from '$lib/tiga/jenis';
	import type { ModeTampil, Penampil } from '$lib/tiga/penampil';
	import Foto from '../Foto.svelte';
	import Ikon from '../Ikon.svelte';

	// D09: penampil model 3D. three.js dimuat dinamis saat komponen ini tampil.
	// Bisa dipakai dengan mouse (seret, gulir), sentuh (geser, cubit), dan keyboard (panah, +, -, 0).
	let {
		benda,
		mode = 'satu',
		kode,
		label,
		sorot = null,
		foto,
		class: kelas = ''
	}: {
		benda: Benda[];
		mode?: ModeTampil;
		kode?: string;
		label: string;
		sorot?: number | null;
		/** foto cadangan bila perangkat tidak mendukung WebGL */
		foto?: string;
		class?: string;
	} = $props();

	let kanvas = $state<HTMLCanvasElement>();
	let p = $state<Penampil | null>(null);
	let status = $state<'muat' | 'siap' | 'tidak-didukung'>('muat');
	let putar = $state(false);
	const diam = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const idBantuan = `bantuan-3d-${Math.random().toString(36).slice(2, 7)}`;

	onMount(() => {
		let hidup = true;
		let inst: Penampil | null = null;
		(async () => {
			const m = await import('$lib/tiga/penampil');
			if (!hidup || !kanvas) return;
			if (!m.webglAda()) return void (status = 'tidak-didukung');
			inst = new m.Penampil(kanvas, { diamDiTempat: diam });
			p = inst;
			status = 'siap';
			putar = !diam;
		})();
		return () => {
			hidup = false;
			inst?.hancurkan();
		};
	});

	// Isi adegan mengikuti props.
	$effect(() => {
		const sekarang = p;
		const isi = benda;
		const m = mode;
		const k = kode;
		sekarang?.tampilkan(isi, m, k);
	});
	$effect(() => p?.sorot(sorot));
	$effect(() => p?.aturPutarOtomatis(putar));
	$effect(() => {
		const sistemGelap =
			typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
		p?.aturGelap(tema.pilihan === 'gelap' || (tema.pilihan === 'sistem' && sistemGelap));
	});

	function tombol(e: KeyboardEvent) {
		if (!p) return;
		const aksi: Record<string, () => void> = {
			ArrowLeft: () => p!.putar(-20),
			ArrowRight: () => p!.putar(20),
			'+': () => p!.zoom(0.85),
			'=': () => p!.zoom(0.85),
			'-': () => p!.zoom(1.18),
			'0': () => p!.aturUlang()
		};
		const f = aksi[e.key];
		if (!f) return;
		e.preventDefault();
		putar = false;
		f();
	}
</script>

<div
	class="tiga relative overflow-hidden rounded-lg border border-ln bg-[radial-gradient(120%_90%_at_50%_30%,var(--sf),var(--slot))] {kelas}"
>
	{#if status === 'tidak-didukung'}
		{#if foto}<Foto src={foto} alt={label} class="absolute inset-0 size-full" sizes="600px" />{/if}
		<p class="absolute inset-x-3 bottom-3 m-0 rounded-md bg-sf px-3 py-2 text-ket text-mu">
			Perangkat ini belum mendukung tampilan 3D, jadi yang tampil foto.
		</p>
	{:else}
		<!-- Kanvas bisa difokus supaya model bisa diputar dengan keyboard. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
		<div
			role="img"
			tabindex="0"
			aria-label={label}
			aria-describedby={idBantuan}
			onkeydown={tombol}
			onpointerdown={() => (putar = false)}
			class="absolute inset-0 cursor-grab touch-none outline-offset-[-3px] active:cursor-grabbing"
		>
			<canvas bind:this={kanvas} aria-hidden="true" class="block size-full"></canvas>
		</div>
		<p id={idBantuan} class="sr-only">
			Seret atau pakai panah kiri dan kanan untuk memutar, tombol plus dan minus untuk memperbesar, angka nol
			untuk kembali ke sudut awal.
		</p>
		{#if status === 'muat'}
			<div class="skeleton pointer-events-none absolute inset-0" aria-hidden="true"></div>
			<span class="sr-only" role="status">Memuat model 3D…</span>
		{/if}
		<div
			class="material-pop kilau absolute right-2.5 bottom-2.5 flex items-center gap-0.5 rounded-md border border-ln bg-sf p-1 kaca:rounded-full kaca:border-transparent"
		>
			<button
				type="button"
				class="tombol-3d"
				aria-label="Putar ke kiri"
				onclick={() => ((putar = false), p?.putar(-30))}
			>
				<Ikon nama="putarKiri" ukuran={17} />
			</button>
			<button
				type="button"
				class="tombol-3d"
				aria-label="Putar ke kanan"
				onclick={() => ((putar = false), p?.putar(30))}
			>
				<Ikon nama="putarKanan" ukuran={17} />
			</button>
			<button type="button" class="tombol-3d" aria-label="Perkecil" onclick={() => p?.zoom(1.18)}>
				<Ikon nama="kurang" ukuran={17} />
			</button>
			<button type="button" class="tombol-3d" aria-label="Perbesar" onclick={() => p?.zoom(0.85)}>
				<Ikon nama="tambah" ukuran={17} />
			</button>
			<button
				type="button"
				class="tombol-3d"
				aria-label="Kembali ke sudut awal"
				onclick={() => p?.aturUlang()}
			>
				<Ikon nama="bingkai" ukuran={17} />
			</button>
			<button
				type="button"
				class="tombol-3d"
				aria-pressed={putar}
				aria-label="Putar otomatis"
				onclick={() => (putar = !putar)}
			>
				<Ikon nama={putar ? 'jeda' : 'main'} ukuran={15} />
			</button>
		</div>
		<span
			aria-hidden="true"
			class="pointer-events-none absolute top-2.5 left-2.5 rounded-xs border-[1.5px] border-stamp px-1.5 py-0.5 font-mono text-mikro font-semibold tracking-caps text-stamp uppercase"
		>
			3D · seret untuk memutar
		</span>
	{/if}
</div>

<style>
	.tombol-3d {
		display: flex;
		width: 44px;
		height: 44px;
		align-items: center;
		justify-content: center;
		border-radius: var(--r-sm);
		color: var(--tx);
	}
	:global([data-gaya='kaca']) .tombol-3d {
		border-radius: 999px;
	}
	.tombol-3d:hover {
		background: var(--slot);
	}
	.tombol-3d[aria-pressed='true'] {
		color: var(--pri-ink);
	}
</style>

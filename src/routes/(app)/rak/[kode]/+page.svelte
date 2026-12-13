<script lang="ts">
	import { page } from '$app/state';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import GaleriFoto from '$lib/ui/GaleriFoto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import FormBarang from '$lib/ui/rak/FormBarang.svelte';
	import { bendaUnit, isiPaket, isiUnit } from '$lib/tiga/jenis';
	import Penampil3D from '$lib/ui/tiga/Penampil3D.svelte';
	import SakelarMode3D from '$lib/ui/tiga/SakelarMode3D.svelte';

	const kode = page.params.kode ?? '';
	const baru = kode === 'baru';
	const jenisBaru = page.url.searchParams.get('jenis') === 'paket' ? 'paket' : 'unit';
	const unit = toko.data?.units.find((u) => u.kode === kode);
	const paket = toko.data?.paket.find((p) => p.kode === kode);
	const x = unit ?? paket;
	// Ikut pilihan tampilan katalog (bawaan Foto): foto asli dulu, model 3D tetap bisa dipilih.
	let katalog3d = false;
	try {
		katalog3d = localStorage.getItem('sewain:katalog') === '3d';
	} catch {
		// abaikan: penyimpanan diblokir, pakai bawaan
	}
	let mode3d = $state<'satu' | 'isi' | 'foto'>(x?.foto.length && !katalog3d ? 'foto' : 'satu');
	const benda = $derived.by(() => {
		if (unit) return mode3d === 'isi' ? isiUnit(unit) : [bendaUnit(unit)];
		if (!paket) return [];
		const anggota = (toko.data?.units ?? []).filter((u) => paket.unitIds.includes(u.id));
		return mode3d === 'isi'
			? [...anggota.flatMap(isiUnit), ...isiPaket(paket, [])]
			: isiPaket(paket, anggota);
	});
	const judul = baru
		? jenisBaru === 'paket'
			? 'Paket baru'
			: 'Unit baru'
		: (unit?.nama ?? paket?.nama ?? 'Barang tidak ditemukan');
</script>

<svelte:head><title>{judul} · Sewain</title></svelte:head>

<div class="halaman max-w-[720px]! lg:mx-0! lg:max-w-none!">
	<header class="flex items-center gap-2">
		<a
			href="/rak"
			aria-label="Kembali ke Barang & komponen"
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</a>
		<h1 class="m-0 flex-1 text-h2">{judul}</h1>
	</header>
	<div
		class="flex flex-col gap-[18px] {!baru && x
			? 'lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-8 xl:grid-cols-2'
			: ''}"
	>
		{#if !baru && x}
			<section aria-label="Tampilan barang" class="flex flex-col gap-2.5 lg:sticky lg:top-6">
				{#if mode3d === 'foto'}
					<GaleriFoto
						foto={x.foto}
						alt="Foto {x.nama}"
						class="h-[300px] md:h-[380px] lg:h-[400px] xl:h-[480px]"
					/>
				{:else}
					<Penampil3D
						{benda}
						mode={mode3d}
						kode={x.kode}
						foto={x.foto[0]}
						label="Model 3D {x.nama}{mode3d === 'isi' ? ', semua komponen dijajarkan di meja' : ''}"
						class="h-[300px] md:h-[380px] lg:h-[400px] xl:h-[480px]"
					/>
				{/if}
				<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
					<p class="m-0 text-ket text-mu">
						{mode3d === 'isi'
							? `${benda.length} barang yang harus kembali lengkap`
							: mode3d === 'foto'
								? 'Foto asli barang di rak'
								: 'Bentuk barang, tanpa merek'}
					</p>
					<SakelarMode3D bind:mode={mode3d} adaFoto={x.foto.length > 0} />
				</div>
			</section>
		{/if}
		{#if baru}
			<FormBarang jenis={jenisBaru} />
		{:else if unit}
			<FormBarang jenis="unit" {unit} />
		{:else if paket}
			<FormBarang jenis="paket" {paket} />
		{:else}
			<EmptyState judul="Barang tidak ditemukan" teks="Kode {kode} tidak ada di rak toko ini.">
				{#snippet aksi()}<Button ukuran="sedang" href="/rak">Ke daftar barang</Button>{/snippet}
			</EmptyState>
		{/if}
	</div>
</div>

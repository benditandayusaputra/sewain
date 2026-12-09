<script lang="ts">
	import { page } from '$app/state';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import FormBarang from '$lib/ui/rak/FormBarang.svelte';

	const kode = page.params.kode ?? '';
	const baru = kode === 'baru';
	const jenisBaru = page.url.searchParams.get('jenis') === 'paket' ? 'paket' : 'unit';
	const unit = toko.data?.units.find((u) => u.kode === kode);
	const paket = toko.data?.paket.find((p) => p.kode === kode);
	const judul = baru
		? jenisBaru === 'paket'
			? 'Paket baru'
			: 'Unit baru'
		: (unit?.nama ?? paket?.nama ?? 'Barang tidak ditemukan');
</script>

<svelte:head><title>{judul} · Sewain</title></svelte:head>

<div class="halaman max-w-[720px]! lg:mx-0!">
	<header class="flex items-center gap-2">
		<a
			href="/rak"
			aria-label="Kembali ke Barang & komponen"
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</a>
		<h1 class="m-0 flex-1 text-lg font-extrabold tracking-[-0.02em] lg:text-2xl">{judul}</h1>
	</header>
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

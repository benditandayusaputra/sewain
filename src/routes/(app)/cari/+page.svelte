<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { statusTiket } from '$lib/domain/aturan';
	import { normalLogin } from '$lib/stores/sesi.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import { namaBarang } from '$lib/tampil';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import KodeUnit from '$lib/ui/KodeUnit.svelte';

	// F16: pencarian global barang, penyewa, dan nomor tiket.
	const d = $derived(toko.data!);
	let q = $state(page.url.searchParams.get('q') ?? '');
	const kunci = $derived(q.trim().toLowerCase());
	const hasil = $derived.by(() => {
		if (!kunci) return { barang: [], pelanggan: [], tiket: [] };
		return {
			barang: [...d.units, ...d.paket]
				.filter((x) => `${x.kode} ${x.nama}`.toLowerCase().includes(kunci))
				.slice(0, 8),
			pelanggan: d.pelanggan
				.filter((p) => p.nama.toLowerCase().includes(kunci) || normalLogin(p.wa).includes(normalLogin(kunci)))
				.slice(0, 8),
			tiket: d.tiket
				.filter((t) =>
					`${t.nomor} ${toko.nama(t.pelangganId)} ${namaBarang(t, d)}`.toLowerCase().includes(kunci)
				)
				.sort((a, b) => Date.parse(b.ambil) - Date.parse(a.ambil))
				.slice(0, 10)
		};
	});
	const total = $derived(hasil.barang.length + hasil.pelanggan.length + hasil.tiket.length);
	$effect(() => {
		goto(`/cari${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`, {
			replaceState: true,
			keepFocus: true,
			noScroll: true
		});
	});
</script>

<svelte:head><title>Cari · Sewain</title></svelte:head>

<div class="halaman max-w-[720px]! lg:mx-0! lg:max-w-none!">
	<header class="flex items-center gap-2">
		<button
			type="button"
			aria-label="Kembali"
			onclick={() => history.back()}
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</button>
		<h1 class="m-0 text-h2">Cari</h1>
	</header>
	<form role="search" onsubmit={(e) => e.preventDefault()} class="lg:max-w-[720px]">
		<label class="flex h-12 items-center gap-2 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 text-mu">
			<Ikon nama="cari" ukuran={18} /><span class="sr-only">Cari barang, penyewa, atau kode tiket</span>
			<!-- svelte-ignore a11y_autofocus -->
			<input
				bind:value={q}
				type="search"
				autofocus
				placeholder="Sony, Dimas, SW-1207…"
				class="min-w-0 flex-1 border-0 bg-transparent text-isi text-tx outline-none"
			/>
		</label>
	</form>
	<p class="sr-only" aria-live="polite">{kunci ? `${total} hasil` : ''}</p>
	{#if !kunci}
		<p class="m-0 text-kecil text-mu">
			Cari dengan kode unit (<span class="font-mono">CAM-02</span>), nama penyewa, atau nomor tiket (<span
				class="font-mono"
			>
				SW-1207
			</span>).
		</p>
	{/if}
	{#if kunci && !total}
		<EmptyState
			ikon="cari"
			judul="Tidak ketemu"
			teks="Coba kode unit (CAM-02), nama penyewa, atau nomor tiket (SW-1207)."
		/>
	{/if}
	<div
		class="flex flex-col gap-[18px] lg:grid lg:grid-cols-[repeat(auto-fit,minmax(300px,1fr))] lg:items-start lg:gap-8"
	>
		{#if hasil.tiket.length}
			<section aria-label="Tiket" class="flex flex-col gap-1.5">
				<h2 class="label-seksi m-0 font-normal">Tiket</h2>
				{#each hasil.tiket as t (t.id)}
					{@const s = statusTiket(t, toko.sekarang, d.toko.toleransiMenit)}
					<a
						href="/tiket/{t.nomor}"
						class="flex min-h-12 items-center gap-3 border-t border-ln text-kecil text-tx no-underline hover:bg-slot"
					>
						<span class="font-mono text-ket text-mu">{t.nomor}</span><span class="flex-1 truncate">
							{namaBarang(t, d)} · {toko.nama(t.pelangganId)}
						</span>
						<span class="text-ket {s === 'telat' ? 'font-bold text-late-ink' : 'text-mu'}">
							{s === 'telat' ? 'belum kembali' : s === 'di-luar' ? 'di luar' : s}
						</span>
					</a>
				{/each}
			</section>
		{/if}
		{#if hasil.barang.length}
			<section aria-label="Barang" class="flex flex-col gap-1.5">
				<h2 class="label-seksi m-0 font-normal">Barang</h2>
				{#each hasil.barang as x (x.id)}
					<a
						href="/rak/{x.kode}"
						class="flex min-h-12 items-center gap-3 border-t border-ln text-kecil text-tx no-underline hover:bg-slot"
					>
						<KodeUnit kode={x.kode} /><span class="flex-1">{x.nama}</span>
					</a>
				{/each}
			</section>
		{/if}
		{#if hasil.pelanggan.length}
			<section aria-label="Pelanggan" class="flex flex-col gap-1.5">
				<h2 class="label-seksi m-0 font-normal">Pelanggan</h2>
				{#each hasil.pelanggan as p (p.id)}
					<a
						href="/pelanggan/{p.id}"
						class="flex min-h-12 items-center gap-3 border-t border-ln text-kecil text-tx no-underline hover:bg-slot"
					>
						<span class="flex-1 font-semibold">{p.nama}</span><span class="font-mono text-ket text-mu">
							{p.wa}
						</span>
					</a>
				{/each}
			</section>
		{/if}
	</div>
</div>

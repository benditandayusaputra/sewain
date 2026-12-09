<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { persenBalikModal, statusTiket, unitIdsTiket } from '$lib/domain/aturan';
	import { ribu } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { RAK_LABEL } from '$lib/nav';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import KodeUnit from '$lib/ui/KodeUnit.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';

	const d = $derived(toko.data!);
	const rak = $derived(page.url.searchParams.get('rak') ?? 'semua');
	const status = (uid: string) => {
		const t = d.tiket.find(
			(t) =>
				unitIdsTiket(t, d.paket).includes(uid) &&
				['di-luar', 'telat'].includes(statusTiket(t, toko.sekarang, d.toko.toleransiMenit))
		);
		return t
			? statusTiket(t, toko.sekarang, d.toko.toleransiMenit) === 'telat'
				? 'belum kembali'
				: 'di luar'
			: null;
	};
	const pilihRak = (r: string) =>
		goto(r === 'semua' ? '/rak' : `/rak?rak=${r}`, { replaceState: true, noScroll: true, keepFocus: true });
</script>

<svelte:head><title>Barang &amp; komponen · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaDesktop />
	<header class="flex flex-wrap items-center gap-2">
		<h1 class="m-0 flex-1 text-2xl font-extrabold tracking-[-0.02em] lg:text-[28px]">
			Barang &amp; komponen
		</h1>
		<Button ukuran="sedang" varian="sekunder" href="/rak/baru?jenis=paket">+ Paket</Button>
		<Button ukuran="sedang" href="/rak/baru">+ Unit</Button>
	</header>
	<div role="group" aria-label="Rak" class="-mr-5 flex [scrollbar-width:none] gap-1.5 overflow-x-auto pr-5">
		<Chip aktif={rak === 'semua'} jumlah={d.units.length + d.paket.length} onclick={() => pilihRak('semua')}>
			Semua
		</Chip>
		{#each Object.entries(RAK_LABEL) as [k, l] (k)}
			<Chip
				aktif={rak === k}
				jumlah={k === 'paket' ? d.paket.length : d.units.filter((u) => u.rak === k).length}
				onclick={() => pilihRak(k)}
			>
				{l}
			</Chip>
		{/each}
	</div>

	{#if !d.units.length}
		<EmptyState
			judul="Rak masih kosong"
			teks="Tambahkan unit pertama beserta komponennya. Setiap unit dihitung terpisah, misalnya Sony A6400 #1 dan #2."
		>
			{#snippet aksi()}<Button ukuran="sedang" href="/rak/baru">Tambah unit</Button>{/snippet}
		</EmptyState>
	{:else}
		<ul class="m-0 grid list-none gap-2 p-0 md:grid-cols-2 xl:grid-cols-3" use:stagger>
			{#if rak !== 'paket'}
				{#each d.units.filter((u) => rak === 'semua' || u.rak === rak) as u (u.id)}
					{@const s = status(u.id)}
					<li>
						<a
							href="/rak/{u.kode}"
							class="flex h-full items-center gap-3 rounded-md border border-ln bg-sf p-2.5 text-tx no-underline hover:bg-slot {u.status ===
							'nonaktif'
								? 'opacity-60'
								: ''}"
						>
							<Foto src={u.foto[0]} alt="" class="size-16 shrink-0 rounded-sm" sizes="64px" />
							<span class="flex min-w-0 flex-1 flex-col gap-0.5">
								<span class="flex items-center gap-2">
									<KodeUnit kode={u.kode} /><span class="truncate text-sm font-bold">{u.nama}</span>
								</span>
								<span class="text-xs text-mu">
									{u.komponen.length} komponen · <span class="font-mono">{ribu(u.tarifHarian)}/hr</span> ·
									balik modal
									<span class="font-mono">
										{Math.round(persenBalikModal(u, d.tiket, d.paket, d.units).persen)}%
									</span>
								</span>
								<span
									class="text-xs font-semibold {s === 'belum kembali'
										? 'text-late-ink'
										: u.status !== 'aktif'
											? 'text-pri-ink'
											: 'text-mu'}"
								>
									{u.status === 'nonaktif'
										? 'Tidak disewakan'
										: u.status === 'servis'
											? 'Sedang servis'
											: (s ?? 'Di rak')}
								</span>
							</span>
						</a>
					</li>
				{/each}
			{/if}
			{#if rak === 'semua' || rak === 'paket'}
				{#each d.paket as p (p.id)}
					<li>
						<a
							href="/rak/{p.kode}"
							class="flex h-full items-center gap-3 rounded-md border border-dashed border-ln-2 bg-sf p-2.5 text-tx no-underline hover:bg-slot"
						>
							<Foto src={p.foto[0]} alt="" class="size-16 shrink-0 rounded-sm" sizes="64px" />
							<span class="flex min-w-0 flex-1 flex-col gap-0.5">
								<span class="flex items-center gap-2">
									<KodeUnit kode={p.kode} /><span class="truncate text-sm font-bold">{p.nama}</span>
								</span>
								<span class="text-xs text-mu">
									Isi: {p.unitIds.map((id) => d.units.find((u) => u.id === id)?.kode).join(', ')}{p.komponen
										?.length
										? ` + ${p.komponen.map((k) => k.nama.toLowerCase()).join(', ')}`
										: ''}
								</span>
								<span class="font-mono text-xs">{ribu(p.tarifHarian)}/hr</span>
							</span>
						</a>
					</li>
				{/each}
			{/if}
		</ul>
	{/if}
</div>

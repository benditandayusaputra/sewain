<script lang="ts">
	import { hitungTagihan } from '$lib/domain/aturan';
	import { normalLogin } from '$lib/stores/sesi.svelte';
	import { rupiah } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { toko } from '$lib/stores/toko.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';

	const d = $derived(toko.data!);
	let q = $state('');
	const daftar = $derived(
		d.pelanggan
			.map((p) => {
				const tk = d.tiket.filter((t) => t.pelangganId === p.id && t.status !== 'batal');
				return {
					p,
					sewa: tk.length,
					telat: tk.filter((t) => t.tagihan.some((b) => b.jenis === 'telat')).length,
					belanja: tk.reduce((s, t) => s + hitungTagihan(t.tagihan, []).total, 0)
				};
			})
			.filter(
				(x) =>
					!q.trim() ||
					x.p.nama.toLowerCase().includes(q.trim().toLowerCase()) ||
					normalLogin(x.p.wa).includes(normalLogin(q))
			)
			.sort((a, b) => b.sewa - a.sewa)
	);
</script>

<svelte:head><title>Pelanggan · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaDesktop />
	<h1 class="m-0 text-2xl font-extrabold tracking-[-0.02em] lg:text-[28px]">Pelanggan</h1>
	<label class="flex h-11 items-center rounded-md border-[1.5px] border-ln-2 bg-sf px-3 lg:max-w-[420px]">
		<span class="sr-only">Cari nama atau nomor WA</span>
		<input
			bind:value={q}
			type="search"
			placeholder="Cari nama atau nomor WA"
			class="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
		/>
	</label>
	{#if !daftar.length}
		<EmptyState
			ikon="pelanggan"
			judul={d.pelanggan.length ? 'Tidak ada yang cocok' : 'Belum ada pelanggan'}
			teks={d.pelanggan.length
				? 'Coba kata kunci lain.'
				: 'Pelanggan tercatat otomatis saat kamu membuat tiket.'}
		/>
	{:else}
		<ul class="m-0 grid list-none gap-2 p-0 md:grid-cols-2 xl:grid-cols-3" use:stagger>
			{#each daftar as x (x.p.id)}
				<li>
					<a
						href="/pelanggan/{x.p.id}"
						class="flex h-full flex-col gap-1 rounded-md border border-ln bg-sf px-3.5 py-3 text-tx no-underline hover:bg-slot"
					>
						<span class="flex items-baseline justify-between gap-2">
							<span class="text-sm font-bold">{x.p.nama}</span><span class="font-mono text-xs text-mu">
								{x.p.wa}
							</span>
						</span>
						<span class="text-xs text-mu">
							{x.sewa} kali sewa · <span class="font-mono">{rupiah(x.belanja)}</span>{#if x.telat}&nbsp;· <span
									class="font-semibold text-late-ink"
								>
									{x.telat}× telat
								</span>{/if}
						</span>
						{#if x.p.catatan}<span class="line-clamp-2 text-xs text-tx-2">{x.p.catatan}</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { tanggalPanjang } from '$lib/format';
	import { toko } from '$lib/stores/toko.svelte';
	import Ikon from '../Ikon.svelte';

	// Bar atas desktop: tanggal, pencarian global (pintasan "/"), dan tombol tiket baru.
	let q = $state('');
	let input = $state<HTMLInputElement>();

	function pintasan(e: KeyboardEvent) {
		const t = e.target as HTMLElement;
		if (e.key !== '/' || t.closest('input, textarea, select, [contenteditable]')) return;
		e.preventDefault();
		input?.focus();
	}
	function cari(e: SubmitEvent) {
		e.preventDefault();
		goto(`/cari?q=${encodeURIComponent(q.trim())}`);
	}
</script>

<svelte:window onkeydown={pintasan} />

<div class="hidden flex-wrap items-center justify-between gap-3 lg:flex">
	<span class="font-mono text-ket tracking-caps text-mu uppercase">{tanggalPanjang(toko.sekarang)}</span>
	<div class="flex flex-wrap gap-2.5">
		<form role="search" onsubmit={cari}>
			<label
				class="flex h-[38px] items-center gap-2 rounded-sm border border-ln bg-sf pr-2 pl-3 text-mu focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pri kaca:rounded-full kaca:border-transparent kaca:bg-panel-2 kaca:shadow-[var(--kaca-tepi)] kaca:backdrop-blur-xl"
			>
				<Ikon nama="cari" ukuran={16} />
				<span class="sr-only">Cari barang, penyewa, atau kode tiket</span>
				<input
					bind:this={input}
					bind:value={q}
					type="search"
					placeholder="Cari barang, penyewa, SW-…"
					class="w-[200px] border-0 bg-transparent text-label font-medium text-tx outline-none placeholder:text-mu"
				/>
				<kbd
					class="rounded-xs border border-ln px-1.5 font-mono text-seksi"
					aria-label="Pintasan: garis miring"
				>
					/
				</kbd>
			</label>
		</form>
		<a
			href="/barang"
			class="tombol-utama flex h-[38px] items-center rounded-sm bg-pri-btn px-4 text-kecil font-bold text-on-pri no-underline kaca:rounded-full"
		>
			+ Tiket sewa
		</a>
	</div>
</div>

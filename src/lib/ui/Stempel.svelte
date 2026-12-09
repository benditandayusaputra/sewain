<script lang="ts">
	import type { Snippet } from 'svelte';
	// Stempel miring: mono kapital, border, rotasi -5 sampai -10 derajat.
	let {
		children,
		warna = 'stamp',
		putar = -5,
		ukuran = 9,
		el = $bindable(),
		class: kelas = ''
	}: {
		children: Snippet;
		warna?: 'stamp' | 'ok' | 'tinta';
		putar?: number;
		ukuran?: number;
		el?: HTMLElement;
		class?: string;
	} = $props();
	// "tinta" untuk stempel di atas --board: --stamp di sana kurang kontras (AA) di tema terang.
	const GAYA = {
		stamp: 'border-stamp text-stamp',
		ok: 'border-ok text-ok',
		tinta: 'border-pri-ink text-pri-ink'
	};
</script>

<span
	bind:this={el}
	class="inline-block rounded-xs border-[1.5px] px-1.5 py-0.5 font-mono font-semibold tracking-[0.1em] whitespace-nowrap uppercase {GAYA[
		warna
	]} {kelas}"
	style="font-size: {ukuran}px; transform: rotate({putar}deg)"
>
	{@render children()}
</span>

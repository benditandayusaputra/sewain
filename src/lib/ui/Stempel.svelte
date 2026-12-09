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
		warna?: 'stamp' | 'ok';
		putar?: number;
		ukuran?: number;
		el?: HTMLElement;
		class?: string;
	} = $props();
</script>

<span
	bind:this={el}
	class="inline-block rounded-xs border-[1.5px] px-1.5 py-0.5 font-mono font-semibold tracking-[0.1em] whitespace-nowrap uppercase {warna ===
	'ok'
		? 'border-ok text-ok'
		: 'border-stamp text-stamp'} {kelas}"
	style="font-size: {ukuran}px; transform: rotate({putar}deg)"
>
	{@render children()}
</span>

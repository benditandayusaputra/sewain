<script lang="ts">
	import type { Snippet } from 'svelte';
	// Kartu tiket: atas (barang dan penyewa), garis sobekan dengan dua lubang, bawah (aksi).
	let {
		atas,
		bawah,
		telat = false,
		el = $bindable(),
		class: kelas = '',
		...rest
	}: {
		atas: Snippet;
		bawah?: Snippet;
		telat?: boolean;
		el?: HTMLElement;
		class?: string;
		[k: string]: unknown;
	} = $props();
</script>

<article
	bind:this={el}
	class="relative rounded-md border bg-sf {telat ? 'border-late-line' : 'border-ln'} {kelas}"
	style="--sobek: var({telat ? '--late-line' : '--ln'})"
	{...rest}
>
	{@render atas()}
	{#if bawah}
		<div aria-hidden="true" class="sobekan"></div>
		{@render bawah()}
	{/if}
</article>

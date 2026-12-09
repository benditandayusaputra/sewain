<script lang="ts">
	import type { Snippet } from 'svelte';
	import Ikon, { type NamaIkon } from './Ikon.svelte';
	let {
		ikon = 'barang',
		judul,
		teks,
		aksi,
		ringkas = false
	}: { ikon?: NamaIkon; judul: string; teks?: string; aksi?: Snippet; ringkas?: boolean } = $props();
</script>

<div
	class="flex flex-col items-center gap-2 rounded-lg border-[1.5px] border-dashed border-ln-2 text-center {ringkas
		? 'px-4 py-5'
		: 'px-6 py-10'}"
>
	<span class="flex size-11 items-center justify-center rounded-full bg-slot text-mu">
		<Ikon nama={ikon} />
	</span>
	<p class="m-0 text-[15px] font-bold">{judul}</p>
	{#if teks}<p class="m-0 max-w-[36ch] text-[13px] text-mu">{teks}</p>{/if}
	{#if aksi}<div class="mt-1 flex flex-wrap justify-center gap-2">{@render aksi()}</div>{/if}
</div>

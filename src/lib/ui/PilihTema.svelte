<script lang="ts">
	import { tema, type PilihanTema } from '$lib/stores/tema.svelte';
	import Ikon from './Ikon.svelte';
	// Tiga tombol Sistem / Terang / Gelap (sidebar desktop dan Pengaturan).
	let { ringkas = true }: { ringkas?: boolean } = $props();
	const opsi: { p: PilihanTema; label: string; ikon: 'monitor' | 'terang' | 'gelap' }[] = [
		{ p: 'sistem', label: 'Sistem', ikon: 'monitor' },
		{ p: 'terang', label: 'Terang', ikon: 'terang' },
		{ p: 'gelap', label: 'Gelap', ikon: 'gelap' }
	];
</script>

<div role="group" aria-label="Tema tampilan" class="grid grid-cols-3 gap-1">
	{#each opsi as o (o.p)}
		{@const aktif = tema.pilihan === o.p}
		<button
			type="button"
			aria-pressed={aktif}
			aria-label={ringkas && !aktif ? o.label : undefined}
			onclick={() => tema.atur(o.p)}
			class="flex h-[30px] items-center justify-center gap-1.5 rounded-sm text-ket font-semibold {aktif
				? 'bg-sf text-tx'
				: 'text-mu hover:text-tx'}"
		>
			<Ikon nama={o.ikon} ukuran={15} />
			{#if aktif || !ringkas}{o.label}{/if}
		</button>
	{/each}
</div>

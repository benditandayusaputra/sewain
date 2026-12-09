<script lang="ts">
	import { tema } from '$lib/stores/tema.svelte';
	import Ikon from './Ikon.svelte';
	// Tombol ikon di HP dan halaman masuk: memutar Sistem, Terang, Gelap.
	let { denganTeks = false }: { denganTeks?: boolean } = $props();
	const ikon = $derived(
		tema.pilihan === 'terang' ? 'terang' : tema.pilihan === 'gelap' ? 'gelap' : 'temaSistem'
	);
	const teks = $derived({ sistem: 'Sistem', terang: 'Terang', gelap: 'Gelap' }[tema.pilihan]);
</script>

<button
	type="button"
	aria-label="Tema tampilan: {tema.label}. Ketuk untuk ganti."
	onclick={() => tema.putar()}
	class="flex h-11 items-center justify-center gap-1.5 rounded-md text-tx {denganTeks
		? 'h-[38px] px-2.5 text-[13px] font-semibold text-mu'
		: 'w-11'}"
>
	<Ikon nama={ikon} ukuran={denganTeks ? 16 : 20} />
	{#if denganTeks}<span aria-hidden="true">{teks}</span>{/if}
</button>

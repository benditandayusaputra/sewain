<script lang="ts">
	import Foto from './Foto.svelte';

	// Foto asli barang di tempat penampil 3D: ukuran wadah sama (lewat class), jadi tidak ada lompatan.
	let { foto, alt, class: kelas = '' }: { foto: string[]; alt: string; class?: string } = $props();
	let aktif = $state(0);
	const i = $derived(Math.min(aktif, Math.max(0, foto.length - 1)));
</script>

<div class="relative overflow-hidden rounded-lg border border-ln bg-slot {kelas}">
	{#key foto[i]}
		<Foto
			src={foto[i]}
			alt="{alt}{foto.length > 1 ? `, foto ${i + 1} dari ${foto.length}` : ''}"
			class="absolute inset-0 size-full"
			sizes="(min-width: 1024px) 50vw, 100vw"
			lazy={false}
		/>
	{/key}
	{#if foto.length > 1}
		<div
			role="group"
			aria-label="Pilih foto"
			class="material-pop absolute bottom-2.5 left-2.5 flex gap-1.5 rounded-md border border-ln bg-sf p-1 kaca:rounded-full kaca:border-transparent"
		>
			{#each foto as f, n (f)}
				<button
					type="button"
					aria-pressed={n === i}
					aria-label="Foto {n + 1}"
					onclick={() => (aktif = n)}
					class="size-11 overflow-hidden rounded-sm border-2 p-0 kaca:rounded-full {n === i
						? 'border-pri'
						: 'border-transparent opacity-70 hover:opacity-100'}"
				>
					<Foto src={f} alt="" class="size-full" sizes="44px" />
				</button>
			{/each}
		</div>
	{/if}
</div>

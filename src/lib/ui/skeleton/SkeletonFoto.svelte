<script lang="ts">
	// Slot foto dengan sudut jendela bidik. Dipakai juga saat foto unggahan diproses.
	let { teks, tinggi = 104 }: { teks?: string; tinggi?: number } = $props();
</script>

<div class="skeleton relative flex items-center justify-center rounded-sm" style="height: {tinggi}px">
	{#each ['top-2 left-2 border-t-2 border-l-2', 'top-2 right-2 border-t-2 border-r-2', 'bottom-2 left-2 border-b-2 border-l-2', 'right-2 bottom-2 border-r-2 border-b-2'] as s (s)}
		<span aria-hidden="true" class="absolute size-2.5 border-book {s}"></span>
	{/each}
	{#if teks}<span class="relative z-1 text-ket font-semibold text-mu">{teks}</span>{/if}
</div>

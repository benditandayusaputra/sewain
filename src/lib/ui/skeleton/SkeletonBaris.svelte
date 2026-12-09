<script lang="ts">
	// Meniru baris "kembali nanti": jam mono 44x16 dan dua baris teks, tinggi 54.
	let { jumlah = 2 }: { jumlah?: number } = $props();
</script>

<div aria-hidden="true">
	{#each Array(jumlah) as _, i (i)}
		<div
			class="grid h-[54px] grid-cols-[52px_1fr_16px] items-center gap-2.5 border-t border-ln {i === jumlah - 1
				? 'border-b'
				: ''}"
		>
			<div class="skeleton h-4 w-11 rounded-xs"></div>
			<div class="flex flex-col gap-1.5">
				<div class="skeleton h-3.5 w-1/2 rounded-xs"></div>
				<div class="skeleton h-3 w-1/3 rounded-xs"></div>
			</div>
			<span></span>
		</div>
	{/each}
</div>

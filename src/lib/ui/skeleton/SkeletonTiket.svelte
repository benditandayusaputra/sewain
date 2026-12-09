<script lang="ts">
	// Meniru kartu tiket: foto 56x56, dua baris teks, sobekan, baris aksi. Tinggi sama dengan kartu asli.
	let { foto = true }: { foto?: boolean } = $props();
</script>

<div aria-hidden="true" class="rounded-md border border-ln bg-sf">
	<div class="flex gap-3 p-3">
		{#if foto}<div class="skeleton size-14 shrink-0 rounded-sm"></div>{/if}
		<div class="flex flex-1 flex-col justify-center gap-2">
			<div class="skeleton h-4 w-3/5 rounded-xs"></div>
			<div class="skeleton h-3 w-2/5 rounded-xs"></div>
			<div class="skeleton h-3 w-1/3 rounded-xs"></div>
		</div>
	</div>
	<div class="sobekan"></div>
	<div class="flex items-center gap-2 px-3 py-2.5">
		<div class="skeleton h-3 w-20 flex-1 rounded-xs"></div>
		<div class="skeleton h-10 w-24 rounded-sm"></div>
		<div class="skeleton h-10 w-28 rounded-sm"></div>
	</div>
</div>

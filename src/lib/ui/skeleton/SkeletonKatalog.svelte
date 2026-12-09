<script lang="ts">
	// Meniru kartu katalog: foto 118 px, judul 70%, kode dan tarif.
	let { jumlah = 4 }: { jumlah?: number } = $props();
</script>

{#each Array(jumlah) as _, i (i)}
	<div aria-hidden="true" class="overflow-hidden rounded-md border-[1.5px] border-ln bg-sf">
		<div class="skeleton h-[118px] rounded-none"></div>
		<div class="flex flex-col gap-1.5 px-2.5 pt-2 pb-2.5">
			<div class="skeleton h-3.5 w-[70%] rounded-xs"></div>
			<div class="flex justify-between">
				<div class="skeleton h-3 w-12 rounded-xs"></div>
				<div class="skeleton h-3 w-10 rounded-xs"></div>
			</div>
		</div>
	</div>
{/each}

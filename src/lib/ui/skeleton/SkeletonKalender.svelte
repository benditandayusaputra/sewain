<script lang="ts">
	// 8 baris unit x 10 kolom, bar dengan posisi tetap (bukan acak setiap render).
	const BAR: [number, number][][] = [
		[
			[0, 3],
			[5, 4]
		],
		[
			[0, 1],
			[3, 3]
		],
		[
			[0, 1],
			[2, 4]
		],
		[[6, 4]],
		[[0, 3]],
		[
			[0, 2],
			[9, 1]
		],
		[[0, 1]],
		[]
	];
</script>

<div aria-hidden="true" class="min-w-[640px]">
	<div class="grid h-[34px] grid-cols-[200px_1fr] items-center">
		<span></span>
		<div class="grid grid-cols-10 justify-items-center">
			{#each Array(10) as _, i (i)}<div class="skeleton h-2.5 w-8 rounded-xs"></div>{/each}
		</div>
	</div>
	{#each BAR as baris, r (r)}
		{#if r === 0 || r === 4 || r === 6}<div class="flex h-7 items-end border-b border-ln pb-1">
				<div class="skeleton h-2.5 w-16 rounded-xs"></div>
			</div>{/if}
		<div class="grid h-11 grid-cols-[200px_1fr] items-center border-b border-ln-soft">
			<div class="flex items-center gap-2">
				<div class="skeleton h-4 w-12 rounded-xs"></div>
				<div class="skeleton h-3.5 w-24 rounded-xs"></div>
			</div>
			<div class="relative h-full">
				{#each baris as [a, n], j (j)}<div
						class="skeleton absolute top-3 bottom-3 rounded-xs"
						style="left: {a * 10}%; width: {n * 10}%"
					></div>{/each}
			</div>
		</div>
	{/each}
</div>

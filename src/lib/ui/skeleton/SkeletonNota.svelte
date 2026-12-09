<!-- 4 baris mono dan baris total, tinggi sama dengan nota. -->
<div
	aria-hidden="true"
	class="flex flex-col gap-1 border-t-[1.5px] border-dashed border-ln bg-sf px-3 pt-2.5 pb-2"
>
	{#each [62, 48, 54] as w, i (i)}
		<div class="flex h-[18px] items-center justify-between">
			<div class="skeleton h-3 rounded-xs" style="width: {w}%"></div>
			<div class="skeleton h-3 w-14 rounded-xs"></div>
		</div>
	{/each}
	<div class="mt-0.5 flex h-[34px] items-center justify-between border-t border-ln pt-1.5">
		<div class="skeleton h-3.5 w-24 rounded-xs"></div>
		<div class="skeleton h-5 w-28 rounded-xs"></div>
	</div>
</div>

<script lang="ts" generics="T extends string">
	// Grup radio berbentuk chip label gantung. Memakai input radio asli supaya panah keyboard berfungsi.
	let {
		nama,
		legend,
		pilihan,
		value = $bindable(),
		error = null,
		sembunyikanLegend = false
	}: {
		nama: string;
		legend: string;
		pilihan: { nilai: T; label: string }[];
		value: T | undefined;
		error?: string | null;
		sembunyikanLegend?: boolean;
	} = $props();
</script>

<fieldset
	class="m-0 flex flex-col gap-1.5 border-0 p-0"
	aria-describedby={error ? `${nama}-err` : undefined}
	data-field={nama}
>
	<legend class="pb-1.5 text-[13px] font-semibold {sembunyikanLegend ? 'sr-only' : ''}">{legend}</legend>
	<div class="flex flex-wrap gap-1.5">
		{#each pilihan as p (p.nilai)}
			<label
				class="relative inline-flex h-9 cursor-pointer items-center rounded-tag pr-3 pl-2.5 text-[13px] font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pri {value ===
				p.nilai
					? 'border border-chip-on bg-chip-on text-chip-on-tx'
					: 'border border-ln-2 text-tx hover:bg-slot'}"
			>
				<input type="radio" name={nama} value={p.nilai} bind:group={value} class="sr-only" />
				{p.label}
			</label>
		{/each}
	</div>
	{#if error}<span id="{nama}-err" class="text-xs font-semibold text-err-ink" data-galat>{error}</span>{/if}
</fieldset>

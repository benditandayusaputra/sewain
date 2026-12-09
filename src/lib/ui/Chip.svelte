<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	// Chip berbentuk label gantung. Toggle memakai aria-pressed. Untuk pilihan tunggal pakai PilihanRadio.
	let {
		aktif = false,
		titik = false,
		jumlah,
		children,
		class: kelas = '',
		...rest
	}: { aktif?: boolean; titik?: boolean; jumlah?: number; children: Snippet; class?: string } & Omit<
		HTMLButtonAttributes,
		'class'
	> = $props();
</script>

<button
	type="button"
	aria-pressed={aktif}
	class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-tag pr-3 pl-2.5 text-[13px] font-semibold whitespace-nowrap {aktif
		? 'border border-chip-on bg-chip-on text-chip-on-tx'
		: 'border border-ln-2 bg-transparent text-tx hover:bg-slot'} {kelas}"
	{...rest}
>
	{#if titik}<span aria-hidden="true" class="size-[5px] rounded-full {aktif ? 'bg-chip-on-tx' : 'bg-mu'}"
		></span>{/if}
	{@render children()}
	{#if jumlah !== undefined}<span class="font-mono text-[11px] opacity-80">{jumlah}</span>{/if}
</button>

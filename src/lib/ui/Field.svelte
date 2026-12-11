<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Ikon from './Ikon.svelte';
	import { saatBlur } from './fokusGalat';

	type Props = {
		id: string;
		label: string;
		value?: string | number | null;
		error?: string | null;
		bantuan?: string;
		mono?: boolean;
		/** konten di kanan label (misalnya tautan) */
		labelKanan?: Snippet;
		/** konten di dalam field sebelah kanan (misalnya tombol tampilkan) */
		akhiran?: Snippet;
		/** konten di bawah field, menggantikan bantuan biasa */
		bawah?: Snippet;
		tinggi?: 46 | 48;
		el?: HTMLInputElement;
		class?: string;
	} & Omit<HTMLInputAttributes, 'id' | 'value' | 'class'>;

	let {
		id,
		label,
		value = $bindable(),
		error = null,
		bantuan,
		mono = false,
		labelKanan,
		akhiran,
		bawah,
		tinggi = 48,
		el = $bindable(),
		class: kelas = '',
		onblur,
		...rest
	}: Props = $props();

	// Setelah pernah error, tinggi baris pesan dipertahankan supaya tombol di bawahnya tidak bergeser
	// saat error hilang ketika blur (klik pertama tidak "meleset").
	let pernahGalat = $state(false);
	$effect(() => {
		if (error) pernahGalat = true;
	});
	const idPesan = $derived(error ? `${id}-err` : bantuan || bawah ? `${id}-help` : undefined);
</script>

<div class="flex flex-col gap-1.5 {kelas}" data-field={id}>
	<div class="flex items-baseline justify-between gap-2">
		<label for={id} class="text-[13px] leading-[1.3] font-semibold">{label}</label>
		{@render labelKanan?.()}
	</div>
	<div class="relative">
		<input
			{id}
			bind:this={el}
			bind:value
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={idPesan}
			class="w-full min-w-0 rounded-md border-[1.5px] bg-sf px-3.5 text-[15px] font-medium text-tx placeholder:text-mu {mono
				? 'font-mono'
				: ''} {error ? 'border-err' : 'border-ln-2'} {akhiran ? 'pr-13' : ''}"
			style="height: {tinggi}px"
			onblur={(e) => saatBlur(() => onblur?.(e as never))}
			{...rest}
		/>
		{@render akhiran?.()}
	</div>
	{#if error}
		<span id="{id}-err" class="flex items-center gap-1.5 text-xs font-semibold text-err-ink" data-galat>
			<Ikon nama="seru" ukuran={14} tebal={2.2} />{error}
		</span>
	{:else if bawah}
		<div id="{id}-help">{@render bawah()}</div>
	{:else if pernahGalat && !bantuan}
		<span aria-hidden="true" class="h-[18px]"></span>
	{:else if bantuan}
		<span id="{id}-help" class="text-xs text-mu">{bantuan}</span>
	{/if}
</div>

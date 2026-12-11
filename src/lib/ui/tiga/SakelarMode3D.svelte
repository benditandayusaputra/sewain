<script lang="ts">
	import { radioGrup } from '../radioGrup';
	import Ikon from '../Ikon.svelte';
	// "Bentuk" = barangnya saja, "Isi tas" = semua komponen dijajarkan di meja.
	let { mode = $bindable('satu') }: { mode?: 'satu' | 'isi' } = $props();
	const OPSI = [
		{ id: 'satu', label: 'Bentuk', ikon: 'kubus' },
		{ id: 'isi', label: 'Isi tas', ikon: 'kisi' }
	] as const;
</script>

<div
	role="radiogroup"
	use:radioGrup
	aria-label="Tampilan model"
	class="flex rounded-md bg-slot p-1 kaca:rounded-full"
>
	{#each OPSI as o (o.id)}
		<button
			type="button"
			role="radio"
			aria-checked={mode === o.id}
			onclick={() => (mode = o.id)}
			class="flex h-9 items-center gap-1.5 rounded-sm px-3 text-label font-semibold kaca:rounded-full {mode ===
			o.id
				? 'bg-sf text-tx shadow-[0_1px_2px_rgb(0_0_0/0.12)]'
				: 'text-mu hover:text-tx'}"
		>
			<Ikon nama={o.ikon} ukuran={16} />{o.label}
		</button>
	{/each}
</div>

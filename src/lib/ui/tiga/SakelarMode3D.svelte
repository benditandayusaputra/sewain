<script lang="ts">
	import { radioGrup } from '../radioGrup';
	import Ikon, { type NamaIkon } from '../Ikon.svelte';
	// "Bentuk" = barangnya saja, "Isi tas" = semua komponen dijajarkan di meja, "Foto" = foto asli barang.
	let { mode = $bindable('satu'), adaFoto = false }: { mode?: 'satu' | 'isi' | 'foto'; adaFoto?: boolean } =
		$props();
	const OPSI = $derived(
		[
			{ id: 'satu', label: 'Bentuk', ikon: 'kubus' },
			{ id: 'isi', label: 'Isi tas', ikon: 'kisi' },
			{ id: 'foto', label: 'Foto', ikon: 'gambar' }
		].filter((o) => adaFoto || o.id !== 'foto') as {
			id: 'satu' | 'isi' | 'foto';
			label: string;
			ikon: NamaIkon;
		}[]
	);
</script>

<div
	role="radiogroup"
	use:radioGrup
	aria-label="Tampilan barang"
	class="flex rounded-md bg-slot p-1 kaca:rounded-full"
>
	{#each OPSI as o (o.id)}
		<button
			type="button"
			role="radio"
			aria-checked={mode === o.id}
			onclick={() => (mode = o.id)}
			class="flex h-9 items-center gap-1.5 rounded-sm px-3 text-label font-semibold whitespace-nowrap kaca:rounded-full {mode ===
			o.id
				? 'bg-sf text-tx shadow-[0_1px_2px_rgb(0_0_0/0.12)]'
				: 'text-mu hover:text-tx'}"
		>
			<Ikon nama={o.ikon} ukuran={16} />{o.label}
		</button>
	{/each}
</div>

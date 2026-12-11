<script lang="ts">
	import type { BarisTagihan } from '$lib/domain/types';
	import { hitungTagihan } from '$lib/domain/aturan';
	import { angka, rupiah } from '$lib/format';
	import { hitung, stagger } from '$lib/motion';
	import Stempel from '../Stempel.svelte';

	// Nota mono dengan tepi bawah bergerigi. A10: baris muncul berurutan dan total dihitung naik.
	let {
		baris,
		pembayaran,
		labelTotal = 'Tambah bayar',
		sewaLunas = false,
		cap = $bindable(),
		el = $bindable(),
		tampilCap = false
	}: {
		baris: BarisTagihan[];
		pembayaran: { jumlah: number }[];
		labelTotal?: string;
		/** stempel kecil LUNAS di baris sewa kalau sewa sudah dibayar di depan */
		sewaLunas?: boolean;
		cap?: HTMLElement;
		el?: HTMLElement;
		tampilCap?: boolean;
	} = $props();

	const t = $derived(hitungTagihan(baris, pembayaran));
	const nilaiTotal = $derived(labelTotal === 'Total' ? t.total : Math.max(0, t.sisa));
</script>

<section
	bind:this={el}
	aria-label="Nota"
	class="relative flex flex-col gap-1 border-t-[1.5px] border-dashed border-ln bg-sf px-3 pt-2.5 pb-2 font-mono text-ket"
>
	<span
		aria-hidden="true"
		class="absolute inset-x-0 -bottom-2 h-2 bg-[linear-gradient(135deg,var(--sf)_50%,transparent_50%),linear-gradient(225deg,var(--sf)_50%,transparent_50%)] bg-size-[10px_8px] bg-repeat-x"
	></span>
	<div class="flex flex-col gap-1" use:stagger>
		{#each baris as b, i (i)}
			<div class="relative flex justify-between gap-3 {b.jenis === 'sewa' ? 'text-mu' : ''}">
				<span class="uppercase">{b.label}</span><span>
					{b.jumlah < 0 ? '−' : ''}{angka(Math.abs(b.jumlah))}
				</span>
				{#if b.jenis === 'sewa' && sewaLunas && i === 0}
					<Stempel warna="ok" putar={-8} ukuran={11} class="absolute -top-[5px] right-16 tracking-lebar">
						Lunas
					</Stempel>
				{/if}
			</div>
		{/each}
		{#if labelTotal !== 'Total' && t.dibayar > 0 && !sewaLunas}
			<div class="flex justify-between text-mu">
				<span>SUDAH DIBAYAR</span><span>−{angka(t.dibayar)}</span>
			</div>
		{/if}
	</div>
	<div class="relative mt-0.5 flex items-baseline justify-between border-t border-ln pt-1.5">
		<span class="font-sans text-kecil font-bold">{labelTotal}</span>
		<span class="text-besar font-semibold">
			<span aria-hidden="true" use:hitung={{ nilai: nilaiTotal, format: rupiah, dari: 0, tunda: 0.25 }}
			></span>
			<span class="sr-only">{rupiah(nilaiTotal)}</span>
		</span>
		<span
			bind:this={cap}
			class="pointer-events-none absolute top-1/2 left-[38%] -translate-y-1/2 {tampilCap ? '' : 'opacity-0'}"
			aria-hidden={!tampilCap}
		>
			<Stempel warna="ok" putar={-8} ukuran={18} class="border-2 bg-sf/80 tracking-lebar">Lunas</Stempel>
		</span>
	</div>
</section>

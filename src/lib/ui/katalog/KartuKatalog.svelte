<script lang="ts">
	import { munculCap, tekan } from '$lib/motion';
	import Foto from '../Foto.svelte';

	// Kartu katalog: slider 3 foto (scroll-snap) dengan titik indikator, label centang saat terpilih.
	let {
		id,
		nama,
		kode,
		sub,
		tarif,
		foto,
		terpilih = false,
		nonaktif = null,
		lencana = null,
		onpilih
	}: {
		id: string;
		nama: string;
		kode?: string;
		sub?: string;
		tarif: string;
		foto: string[];
		terpilih?: boolean;
		/** alasan tidak bisa dipilih (kartu tetap tampil di grid) */
		nonaktif?: string | null;
		lencana?: string | null;
		onpilih: () => void;
	} = $props();

	let kartu = $state<HTMLElement>();
	let geser = $state<HTMLElement>();
	let aktifFoto = $state(0);
	const idAlasan = $derived(`alasan-${id}`);

	function gulir() {
		if (!geser) return;
		aktifFoto = Math.round(geser.scrollLeft / Math.max(1, geser.clientWidth));
	}
	function klik() {
		tekan(kartu);
		onpilih();
	}
</script>

<div
	bind:this={kartu}
	data-flip-id="kat-{id}"
	class="relative overflow-hidden rounded-md border-[1.5px] bg-sf {terpilih ? 'border-pri-btn' : 'border-ln'}"
>
	<!-- Wadah gulir harus bisa difokus keyboard (axe: scrollable-region-focusable). -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		bind:this={geser}
		onscroll={gulir}
		class="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto motion-reduce:scroll-auto {nonaktif
			? 'opacity-45'
			: ''}"
		role="region"
		tabindex="0"
		aria-label="Foto {nama}, geser untuk melihat {foto.length} foto"
	>
		{#each foto.length ? foto : [null] as src, i (i)}
			<Foto
				{src}
				alt={i === 0 ? `Foto ${nama}` : `Foto ${nama} ${i + 1}`}
				class="h-[118px] w-full shrink-0 snap-start md:h-[150px]"
				sizes="(min-width: 1024px) 220px, (min-width: 768px) 30vw, 45vw"
			/>
		{/each}
	</div>
	{#if foto.length > 1}
		<div
			aria-hidden="true"
			class="pointer-events-none absolute top-[102px] right-0 left-0 flex justify-center gap-1 md:top-[134px]"
		>
			{#each foto as _, i (i)}
				<span
					class="h-[5px] rounded-[3px] bg-sf transition-all motion-reduce:transition-none {i === aktifFoto
						? 'w-3.5'
						: 'w-[5px] opacity-55'}"
				></span>
			{/each}
		</div>
	{/if}
	{#if terpilih}
		<svg
			use:munculCap
			aria-hidden="true"
			width="22"
			height="28"
			viewBox="0 0 20 26"
			class="pointer-events-none absolute top-1.5 left-2 text-pri-btn"
		>
			<path
				d="M1 7 10 1l9 6v17a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1z"
				fill="currentColor"
				stroke="currentColor"
				stroke-width="1.6"
				stroke-linejoin="round"
			/>
			<circle cx="10" cy="7" r="1.6" class="fill-slot" />
			<path
				d="m5.5 16 3 3 6-6.5"
				fill="none"
				class="stroke-on-pri"
				stroke-width="2.2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	{:else if !nonaktif}
		<svg
			aria-hidden="true"
			width="22"
			height="28"
			viewBox="0 0 20 26"
			class="pointer-events-none absolute top-1.5 left-2 text-sf opacity-85"
		>
			<path
				d="M1 7 10 1l9 6v17a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1z"
				fill="currentColor"
				stroke="currentColor"
				stroke-width="1.6"
				stroke-linejoin="round"
			/>
			<circle cx="10" cy="7" r="1.6" class="fill-slot" />
		</svg>
	{/if}
	{#if lencana}
		<span
			class="pointer-events-none absolute top-2 right-2 rounded-[4px] bg-tip-bg/85 px-1.5 py-0.5 font-mono text-[10px] text-tip-tx"
		>
			{lencana}
		</span>
	{/if}
	{#if nonaktif}
		<span
			id={idAlasan}
			class="pointer-events-none absolute inset-x-2 top-10 rounded-[4px] bg-tip-bg/85 px-1.5 py-[5px] text-center text-[11px] font-bold text-tip-tx"
		>
			{nonaktif}
		</span>
	{/if}
	<button
		type="button"
		aria-pressed={terpilih}
		disabled={!!nonaktif}
		aria-describedby={nonaktif ? idAlasan : undefined}
		onclick={klik}
		class="flex w-full flex-col gap-0.5 border-0 bg-transparent px-2.5 pt-2 pb-2.5 text-left {nonaktif
			? 'text-mu'
			: 'text-tx'}"
	>
		<span class="max-w-full truncate text-[13px] font-bold">
			{nama}<span class="sr-only">{terpilih ? ', terpilih' : ''}</span>
		</span>
		<span class="flex w-full justify-between text-[11px] text-mu">
			<span class={kode ? 'font-mono' : ''}>{kode ?? sub}</span>
			<span class="font-mono {nonaktif ? 'text-mu' : 'text-tx'}">{tarif}</span>
		</span>
	</button>
</div>

<script lang="ts">
	import { radioGrup } from './radioGrup';
	import { DAFTAR_GAYA, tema } from '$lib/stores/tema.svelte';
	import Ikon from './Ikon.svelte';
	// D02: pilihan gaya tampilan. "kartu" untuk Pengaturan (pratinjau mini), "ringkas" untuk sidebar dan menu.
	let {
		varian = 'ringkas',
		namaDiDesktopSaja = false
	}: { varian?: 'ringkas' | 'kartu'; namaDiDesktopSaja?: boolean } = $props();

	// Pratinjau memakai token gaya itu sendiri: data-gaya-mini membuat var() di dalamnya ikut gaya itu.
</script>

{#if varian === 'kartu'}
	<div
		role="radiogroup"
		use:radioGrup
		aria-label="Gaya tampilan"
		class="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2"
	>
		{#each DAFTAR_GAYA as g (g.id)}
			{@const aktif = tema.gaya === g.id}
			<button
				type="button"
				role="radio"
				aria-checked={aktif}
				onclick={() => tema.aturGaya(g.id)}
				class="group flex flex-col gap-2 rounded-lg border-[1.5px] p-2 text-left {aktif
					? 'border-pri'
					: 'border-ln hover:border-ln-2'}"
			>
				<span
					data-gaya-mini={g.id}
					aria-hidden="true"
					class="gaya-mini relative flex h-[74px] overflow-hidden rounded-md"
				>
					<span class="gaya-mini-latar absolute inset-0"></span>
					<span class="gaya-mini-panel relative m-1.5 w-[28%] rounded-[calc(var(--r-panel)/3)]"></span>
					<span class="relative my-2 mr-2 flex flex-1 flex-col gap-1.5">
						<span class="h-2 w-3/4 rounded-full bg-tx"></span>
						<span class="h-1.5 w-1/2 rounded-full bg-mu"></span>
						<span class="mt-auto flex gap-1">
							<span class="h-4 flex-1 rounded-[calc(var(--r-btn)/2)] bg-pri-btn"></span>
							<span class="h-4 w-4 rounded-full bg-late"></span>
						</span>
					</span>
				</span>
				<span class="flex items-center gap-1.5 px-0.5">
					<span class="flex-1 text-label font-bold">{g.nama}</span>
					{#if aktif}<span class="text-pri"><Ikon nama="centang" ukuran={16} tebal={2.4} /></span>{/if}
				</span>
				<span class="px-0.5 text-ket text-mu">{g.ket}</span>
			</button>
		{/each}
	</div>
{:else}
	<div role="radiogroup" use:radioGrup aria-label="Gaya tampilan" class="flex items-center gap-1.5">
		{#each DAFTAR_GAYA as g (g.id)}
			{@const aktif = tema.gaya === g.id}
			<button
				type="button"
				role="radio"
				aria-checked={aktif}
				aria-label="Gaya {g.nama}"
				title={g.nama}
				onclick={() => tema.aturGaya(g.id)}
				class="flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-sm px-1 text-ket font-semibold kaca:rounded-btn {aktif
					? 'bg-sf text-tx shadow-[inset_0_0_0_1.5px_var(--pri)]'
					: 'text-mu hover:text-tx'}"
			>
				<span
					data-gaya-mini={g.id}
					aria-hidden="true"
					class="gaya-mini relative size-4 overflow-hidden rounded-full shadow-[inset_0_0_0_1px_var(--ln-2)]"
				>
					<span class="gaya-mini-latar absolute inset-0"></span>
					<span class="absolute inset-y-0 right-0 w-1/2 bg-pri-btn"></span>
				</span>
				{#if aktif}<span aria-hidden="true" class={namaDiDesktopSaja ? 'hidden lg:inline' : ''}>
						{g.nama}
					</span>{/if}
			</button>
		{/each}
	</div>
{/if}

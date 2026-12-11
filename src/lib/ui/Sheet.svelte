<script lang="ts">
	import type { Snippet } from 'svelte';
	import Ikon from './Ikon.svelte';

	// Dialog modal native: menahan fokus, Esc menutup, fokus kembali ke pemicu.
	// Di HP tampil sebagai sheet dari bawah, di desktop sebagai dialog di tengah.
	let {
		buka = $bindable(false),
		judul,
		children,
		aksi,
		lebar = 440
	}: { buka?: boolean; judul: string; children: Snippet; aksi?: Snippet; lebar?: number } = $props();

	let dlg = $state<HTMLDialogElement>();
	const idJudul = `sheet-${Math.random().toString(36).slice(2, 8)}`;

	$effect(() => {
		if (!dlg) return;
		if (buka && !dlg.open) dlg.showModal();
		if (!buka && dlg.open) dlg.close();
	});
</script>

<dialog
	bind:this={dlg}
	aria-labelledby={idJudul}
	onclose={() => (buka = false)}
	onclick={(e) => e.target === dlg && (buka = false)}
	class="material-pop kilau m-0 mt-auto max-h-[90dvh] w-full max-w-none rounded-t-xl border border-ln bg-sf p-0 text-tx backdrop:bg-tx/40 md:m-auto md:rounded-xl kaca:border-transparent kaca:bg-panel-2"
	style="--lebar: {lebar}px"
>
	{#if buka}
		<div class="flex flex-col gap-4 p-5 md:w-(--lebar) md:max-w-[calc(100vw-48px)]">
			<div class="flex items-center gap-2">
				<h2 id={idJudul} class="flex-1 text-besar font-bold">{judul}</h2>
				<button
					type="button"
					class="-mr-2 flex size-11 items-center justify-center rounded-md"
					aria-label="Tutup"
					onclick={() => (buka = false)}
				>
					<Ikon nama="tutup" />
				</button>
			</div>
			{@render children()}
			{#if aksi}<div class="flex flex-wrap justify-end gap-2">{@render aksi()}</div>{/if}
		</div>
	{/if}
</dialog>

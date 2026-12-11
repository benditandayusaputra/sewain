<script lang="ts">
	import { toastMasuk } from '$lib/motion';
	import { toast } from '$lib/stores/toast.svelte';
	import Ikon from './Ikon.svelte';
</script>

<!-- Dua wilayah: polite untuk info, assertive untuk galat. -->
<div
	class="pointer-events-none fixed inset-x-0 bottom-[92px] z-50 flex flex-col items-center gap-2 px-4 lg:right-6 lg:bottom-6 lg:left-auto lg:items-end"
>
	<div aria-live="polite" class="contents">
		{#each toast.daftar.filter((t) => t.jenis !== 'galat') as t (t.id)}
			<div
				use:toastMasuk
				role="status"
				class="pointer-events-auto flex max-w-[420px] items-center gap-3 rounded-md bg-tip-bg py-2.5 pr-2 pl-4 text-kecil font-semibold text-tip-tx kaca:rounded-full kaca:shadow-[var(--kaca-bayang)] kaca:backdrop-blur-xl"
			>
				{#if t.jenis === 'ok'}<Ikon nama="centang" ukuran={18} tebal={2.4} />{/if}
				<span class="flex-1">{t.teks}</span>
				<button
					type="button"
					class="flex size-9 items-center justify-center rounded-sm kaca:rounded-full"
					aria-label="Tutup pesan"
					onclick={() => toast.tutup(t.id)}
				>
					<Ikon nama="tutup" ukuran={16} />
				</button>
			</div>
		{/each}
	</div>
	<div aria-live="assertive" class="contents">
		{#each toast.daftar.filter((t) => t.jenis === 'galat') as t (t.id)}
			<div
				use:toastMasuk
				role="alert"
				class="pointer-events-auto flex max-w-[420px] items-center gap-3 rounded-md bg-late py-2.5 pr-2 pl-4 text-kecil font-semibold text-on-late kaca:rounded-full kaca:shadow-[var(--kaca-bayang)]"
			>
				<Ikon nama="seru" ukuran={18} tebal={2.2} />
				<span class="flex-1">{t.teks}</span>
				<button
					type="button"
					class="flex size-9 items-center justify-center rounded-sm kaca:rounded-full"
					aria-label="Tutup pesan"
					onclick={() => toast.tutup(t.id)}
				>
					<Ikon nama="tutup" ukuran={16} />
				</button>
			</div>
		{/each}
	</div>
</div>

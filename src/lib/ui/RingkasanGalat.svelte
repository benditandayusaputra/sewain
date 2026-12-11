<script lang="ts">
	import Ikon from './Ikon.svelte';
	// Ringkasan di atas form saat submit gagal. Setiap baris menautkan ke field-nya.
	let {
		galat,
		label,
		el = $bindable()
	}: { galat: Record<string, string | null>; label: Record<string, string>; el?: HTMLElement } = $props();
	const daftar = $derived(Object.entries(galat).filter(([, v]) => v) as [string, string][]);
</script>

{#if daftar.length}
	<div
		bind:this={el}
		tabindex="-1"
		role="alert"
		class="flex flex-col gap-1.5 rounded-md border border-late-line bg-late-soft p-3 text-label text-late-ink outline-none"
	>
		<p class="m-0 flex items-center gap-1.5 font-bold">
			<Ikon nama="seru" ukuran={16} tebal={2.2} />Periksa {daftar.length} isian di bawah:
		</p>
		<ul class="m-0 flex flex-col gap-0.5 pl-6">
			{#each daftar as [id, pesan] (id)}
				<li>
					<!-- Tautan #id hanya menggulir; fokus harus pindah ke field supaya bisa langsung mengetik. -->
					<a
						href="#{id}"
						class="font-semibold text-late-ink underline underline-offset-2"
						onclick={(e) => {
							const f =
								document.getElementById(id) ??
								document.querySelector<HTMLElement>(`[data-field="${id}"] input`);
							if (!f) return;
							e.preventDefault();
							f.focus();
						}}
					>
						{label[id] ?? id}
					</a>: {pesan}
				</li>
			{/each}
		</ul>
	</div>
{/if}

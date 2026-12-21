<script lang="ts">
	import { jam, tanggalSingkat } from '$lib/format';
	import { penyewa } from '$lib/stores/penyewa.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { teksKabar } from '$lib/tampil';

	// M9 P03: beranda penyewa awal (kabar terbaru). Kartu sewa aktif, booking, dan riwayat menyusul di P04.
	const kabar = $derived(penyewa.kabar);
</script>

<svelte:head><title>Sewaku · Sewain</title></svelte:head>

<div class="halaman">
	<div>
		<p class="label-seksi m-0">Sewaku</p>
		<h1 class="m-0 mt-1 text-h1">Halo, {sesi.penyewa?.nama}</h1>
	</div>

	<section aria-labelledby="judul-kabar" class="flex flex-col gap-2">
		<h2 id="judul-kabar" class="label-seksi m-0 font-normal">Kabar terbaru</h2>
		{#if kabar.length}
			<ul class="m-0 flex list-none flex-col gap-2 p-0" aria-live="polite">
				{#each kabar as k (k.id)}
					<li
						class="flex items-start justify-between gap-3 rounded-lg border bg-sf px-4 py-3 {k.jenis ===
						'telat'
							? 'border-late-line'
							: 'border-ln'}"
					>
						<span class="text-kecil {k.jenis === 'telat' ? 'text-late-ink' : 'text-tx'}">{teksKabar(k)}</span>
						<time class="shrink-0 font-mono text-ket text-mu" datetime={new Date(k.pada).toISOString()}>
							{tanggalSingkat(k.pada)} · {jam(k.pada)}
						</time>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="m-0 text-kecil text-mu">Belum ada kabar. Booking dan pengingat akan muncul di sini.</p>
		{/if}
	</section>
</div>

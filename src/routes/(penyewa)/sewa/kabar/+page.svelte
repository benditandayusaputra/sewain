<script lang="ts">
	import { onMount } from 'svelte';
	import { jam, tanggalSingkat } from '$lib/format';
	import { izinNotifikasi, mintaIzinNotifikasi } from '$lib/notifikasi';
	import { penyewa } from '$lib/stores/penyewa.svelte';
	import { teksKabar } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';

	// M9: semua kabar penyewa. Saat dibuka, kabar dianggap sudah dibaca; tanda "baru" yang terlihat sekarang
	// tetap tampil sampai halaman ditinggalkan supaya penyewa tahu mana yang baru.
	const baruSaatDibuka = new Set(penyewa.kabar.filter((k) => k.baru).map((k) => k.id));
	onMount(() => penyewa.tandaiDilihat());
	const kabar = $derived(penyewa.kabar);
	const tautan = (kode: string) => `/sewa/${kode}`;

	let izin = $state(izinNotifikasi());
	async function nyalakan() {
		izin = await mintaIzinNotifikasi();
	}
</script>

<svelte:head><title>Kabar · Sewain</title></svelte:head>

<div class="halaman mx-auto w-full max-w-[720px]">
	<div>
		<p class="label-seksi m-0">Kabar</p>
		<h1 class="m-0 mt-1 text-h1">
			{baruSaatDibuka.size ? `${baruSaatDibuka.size} kabar baru` : 'Tidak ada kabar baru'}
		</h1>
		<p class="m-0 mt-1.5 text-kecil text-mu">
			Jawaban toko, barang diambil, pengingat jam balik, dan nota selesai.
		</p>
	</div>

	{#if izin !== 'tidak-didukung'}
		<div
			class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-sf-2 px-4 py-3"
			aria-live="polite"
		>
			<p class="m-0 min-w-0 flex-1 text-ket text-tx-2">
				{#if izin === 'granted'}
					Notifikasi browser aktif. Kabar baru muncul walaupun tab ini ada di belakang, selama Sewain masih
					terbuka.
				{:else if izin === 'denied'}
					Notifikasi browser diblokir. Izinkan dari pengaturan situs di browser kalau ingin menyalakannya.
				{:else}
					Mau diberi tahu walaupun sedang membuka tab lain? Notifikasi hanya bekerja selama Sewain terbuka;
					untuk pengingat saat tertutup, pakai Tambah ke kalender di detail sewa.
				{/if}
			</p>
			{#if izin === 'default'}
				<Button varian="sekunder" ukuran="sedang" onclick={nyalakan}>Nyalakan notifikasi</Button>
			{/if}
		</div>
	{/if}

	{#if kabar.length}
		<ul class="m-0 flex list-none flex-col gap-2 p-0" aria-live="polite">
			{#each kabar as k (k.id)}
				{@const baru = baruSaatDibuka.has(k.id) || k.baru}
				<li>
					<a
						href={tautan(k.kode)}
						class="flex items-start gap-3 rounded-lg border bg-sf px-4 py-3 text-tx no-underline hover:border-ln-2 {k.jenis ===
						'telat'
							? 'border-late-line'
							: 'border-ln'}"
					>
						<span
							aria-hidden="true"
							class="mt-1.5 size-2 shrink-0 rounded-full {baru
								? k.jenis === 'telat'
									? 'bg-late'
									: 'bg-chip-on'
								: 'bg-transparent'}"
						></span>
						<span class="min-w-0 flex-1 text-kecil {k.jenis === 'telat' ? 'text-late-ink' : ''}">
							{#if baru}<span class="sr-only">Baru: </span>{/if}{teksKabar(k)}
						</span>
						<time class="shrink-0 font-mono text-ket text-mu" datetime={new Date(k.pada).toISOString()}>
							{tanggalSingkat(k.pada)} · {jam(k.pada)}
						</time>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<EmptyState
			ikon="lonceng"
			judul="Belum ada kabar"
			teks="Begitu toko menjawab booking atau jam balik mendekat, kabarnya muncul di sini."
		>
			{#snippet aksi()}<Button ukuran="sedang" href="/sewa/cari">Cari barang</Button>{/snippet}
		</EmptyState>
	{/if}
</div>

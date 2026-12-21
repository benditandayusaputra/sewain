<script lang="ts">
	import { goto } from '$app/navigation';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '../Button.svelte';
	import Ikon from '../Ikon.svelte';
	import Sheet from '../Sheet.svelte';

	// Pemilih toko di sidebar sekaligus menu akun (pengaturan, tentang, keluar).
	let { ringkas = false }: { ringkas?: boolean } = $props();
	let buka = $state(false);
	const t = $derived(toko.data?.toko);

	function keluar() {
		buka = false;
		sesi.keluar();
		goto('/masuk');
	}
</script>

{#if t}
	<button
		type="button"
		aria-haspopup="dialog"
		aria-label="Toko dan akun, sekarang {t.nama} {t.area}"
		onclick={() => (buka = true)}
		class="flex items-center gap-2.5 rounded-md border border-ln bg-sf text-left text-tx {ringkas
			? 'size-11 justify-center self-center'
			: 'ml-1.5 py-2 pr-2.5 pl-3'}"
	>
		{#if ringkas}
			<Ikon nama="pengaturan" ukuran={18} />
		{:else}
			<span class="flex min-w-0 flex-1 flex-col">
				<span class="truncate text-label font-bold">{t.nama}</span>
				<span class="truncate text-seksi text-mu">{t.area}</span>
			</span>
			<span class="text-mu"><Ikon nama="atasBawah" ukuran={16} tebal={2} /></span>
		{/if}
	</button>

	<Sheet bind:buka judul="Toko dan akun">
		<div class="flex flex-col gap-1 rounded-md bg-bg p-3">
			<span class="text-isi font-bold">{t.nama}</span>
			<span class="text-label text-mu">
				{t.area} · buka <span class="font-mono">{t.jamBuka}-{t.jamTutup}</span>
			</span>
			<span class="text-label text-mu">Masuk sebagai {sesi.akun?.nama} ({sesi.akun?.peran})</span>
		</div>
		<p class="m-0 text-ket text-mu">
			Sewain versi lomba mendukung satu toko per akun. Cabang lain bisa didaftarkan dengan akun terpisah.
		</p>
		<div class="flex flex-col gap-2">
			<Button varian="sekunder" ukuran="sedang" href="/pengaturan" onclick={() => (buka = false)}>
				<Ikon nama="pengaturan" ukuran={16} />Pengaturan toko
			</Button>
			<Button varian="sekunder" ukuran="sedang" href="/tentang" onclick={() => (buka = false)}>
				<Ikon nama="info" ukuran={16} />Tentang dan kredit foto
			</Button>
			<Button
				varian="sekunder"
				ukuran="sedang"
				href="/masuk?ganti=1"
				target="_blank"
				rel="noopener"
				onclick={() => (buka = false)}
			>
				<Ikon nama="kamera" ukuran={16} />Buka tab untuk penyewa
			</Button>
			<Button varian="bahaya" ukuran="sedang" onclick={keluar}>
				<Ikon nama="keluar" ukuran={16} />Keluar
			</Button>
		</div>
	</Sheet>
{/if}

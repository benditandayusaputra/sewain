<script lang="ts">
	import { page } from '$app/state';
	import Button from '$lib/ui/Button.svelte';
	import Logo from '$lib/ui/Logo.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
</script>

<svelte:head><title>{page.status === 404 ? 'Halaman tidak ada' : 'Ada masalah'} · Sewain</title></svelte:head>

<main id="konten" class="mx-auto flex min-h-dvh max-w-[480px] flex-col items-start justify-center gap-4 px-6">
	<Logo />
	<span
		class="rounded-xs border-2 border-stamp px-2 py-0.5 font-mono text-ket font-semibold tracking-lebar text-stamp"
		style="transform: rotate(-6deg)"
	>
		{page.status === 404 ? 'TIDAK ADA DI RAK' : `GALAT ${page.status}`}
	</span>
	<h1 class="m-0 text-h1">
		{page.status === 404 ? 'Halaman ini tidak ditemukan.' : 'Ada yang tidak beres.'}
	</h1>
	<p class="m-0 text-isi text-mu">
		{page.status === 404
			? 'Alamatnya mungkin salah ketik atau sudah dipindah. Kembali ke meja sewa untuk melanjutkan.'
			: `${page.error?.message ?? 'Coba muat ulang halaman.'} Kalau masih terjadi, reset data contoh di Pengaturan.`}
	</p>
	<Button href={sesi.akun ? '/hari-ini' : sesi.penyewa ? '/sewa' : '/masuk'}>
		{sesi.akun ? 'Ke meja sewa' : sesi.penyewa ? 'Ke Sewaku' : 'Ke halaman masuk'}
	</Button>
</main>

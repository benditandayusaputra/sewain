<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	let { children } = $props();
	// Sudah masuk: toko ke meja sewa, penyewa ke Sewaku. ?ganti=1 membiarkan tab ini masuk dengan akun lain
	// (misalnya tab kedua untuk penyewa, sementara tab pertama tetap toko).
	$effect(() => {
		if (page.url.searchParams.has('ganti')) return;
		if (sesi.akun && toko.data) goto('/hari-ini', { replaceState: true });
		else if (sesi.penyewa) goto('/sewa', { replaceState: true });
	});
</script>

{@render children()}

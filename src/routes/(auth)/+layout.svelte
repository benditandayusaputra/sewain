<script lang="ts">
	import { goto } from '$app/navigation';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	let { children } = $props();
	// Sudah masuk: langsung ke meja sewa.
	$effect(() => {
		if (sesi.akun && toko.data) goto('/hari-ini', { replaceState: true });
	});
</script>

{@render children()}

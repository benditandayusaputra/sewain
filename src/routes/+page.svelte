<script lang="ts">
	import { goto } from '$app/navigation';
	import { sesi } from '$lib/stores/sesi.svelte';
	$effect(() => {
		goto(sesi.akun ? '/hari-ini' : '/masuk', { replaceState: true });
	});
</script>

<p class="sr-only" aria-live="polite">Membuka Sewain…</p>

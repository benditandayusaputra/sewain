<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { muatGerak } from '$lib/motion';
	import { sesi } from '$lib/stores/sesi.svelte';
	import Toaster from '$lib/ui/Toaster.svelte';

	let { children } = $props();
	sesi.pulihkan();
	// GSAP dimuat setelah halaman tampil, di chunk terpisah.
	onMount(() => void muatGerak());
</script>

{#if sesi.siap}{@render children()}{/if}
<Toaster />

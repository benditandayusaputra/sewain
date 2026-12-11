<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { muatSaatSenggang } from '$lib/motion';
	import { sesi } from '$lib/stores/sesi.svelte';
	import Lensa from '$lib/ui/Lensa.svelte';
	import Toaster from '$lib/ui/Toaster.svelte';

	let { children } = $props();
	sesi.pulihkan();
	// GSAP dimuat saat browser senggang, di chunk terpisah (tidak menghalangi render pertama).
	onMount(muatSaatSenggang);
</script>

<Lensa />
{#if sesi.siap}{@render children()}{/if}
<Toaster />

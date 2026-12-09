<script lang="ts">
	import { fadeMasuk } from '$lib/motion';
	import { muat } from '$lib/stores/muat.svelte';
	import KalenderRak from '$lib/ui/kalender/KalenderRak.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';
	import SkeletonKalender from '$lib/ui/skeleton/SkeletonKalender.svelte';
</script>

<svelte:head><title>Kalender rak · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaDesktop />
	<div>
		<h1 class="m-0 text-2xl font-extrabold tracking-[-0.02em] lg:text-[28px]">Kalender rak</h1>
		<p class="m-0 mt-1 text-sm text-mu">
			10 hari per unit. Tekan bar untuk membuka tiketnya. Geser ke samping di layar kecil.
		</p>
	</div>
	<div aria-busy={muat.aktif}>
		{#if muat.aktif}<div class="h-[42px]"></div>
			<div class="overflow-hidden"><SkeletonKalender /></div>{:else}<div use:fadeMasuk>
				<KalenderRak />
			</div>{/if}
	</div>
</div>

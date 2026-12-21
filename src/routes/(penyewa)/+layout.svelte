<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { sesi } from '$lib/stores/sesi.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Logo from '$lib/ui/Logo.svelte';
	import TombolTema from '$lib/ui/TombolTema.svelte';

	// M9: rute penyewa. Belum masuk sebagai penyewa diarahkan ke Masuk, lalu kembali ke sini.
	let { children } = $props();
	$effect(() => {
		if (!sesi.penyewa)
			goto(`/masuk?ke=${encodeURIComponent(page.url.pathname + page.url.search)}`, { replaceState: true });
	});

	function keluar() {
		sesi.keluar();
		goto('/masuk', { replaceState: true });
	}
</script>

{#if sesi.penyewa}
	<a
		href="#konten"
		class="sr-only-focusable fixed top-2 left-2 z-50 rounded-md bg-sf px-3 py-2 text-label font-semibold text-tx"
	>
		Lewati ke konten
	</a>
	<header class="material-panel sticky top-0 z-30 border-b border-ln">
		<div class="mx-auto flex h-14 max-w-[960px] items-center gap-2 px-4 sm:px-6">
			<a href="/sewa" class="mr-auto text-tx no-underline" aria-label="Sewaku, beranda penyewa">
				<Logo ukuran={26} teks={18} />
			</a>
			<TombolTema />
			<Button varian="sekunder" ukuran="kecil" onclick={keluar}>
				<Ikon nama="keluar" ukuran={15} />Keluar
			</Button>
		</div>
	</header>
	<main id="konten" tabindex="-1" class="mx-auto w-full max-w-[960px] px-4 pt-5 pb-16 outline-none sm:px-6">
		{@render children()}
	</main>
{/if}

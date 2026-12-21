<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { masuk } from '$lib/motion';
	import { NAV_PENYEWA, aktifDi } from '$lib/nav';
	import { penyewa } from '$lib/stores/penyewa.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Logo from '$lib/ui/Logo.svelte';
	import NavBawah from '$lib/ui/shell/NavBawah.svelte';
	import TombolTema from '$lib/ui/TombolTema.svelte';

	// M9: rute penyewa. Belum masuk sebagai penyewa diarahkan ke Masuk, lalu kembali ke sini.
	let { children } = $props();
	$effect(() => {
		if (!sesi.penyewa)
			goto(`/masuk?ke=${encodeURIComponent(page.url.pathname + page.url.search)}`, { replaceState: true });
	});

	const baru = $derived(penyewa.kabar.filter((k) => k.baru).length);
	const lencana = $derived<Record<string, number>>(baru ? { '/sewa/kabar': baru } : {});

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
		<div class="mx-auto flex h-14 max-w-[1040px] items-center gap-2 px-4 sm:px-6">
			<a href="/sewa" class="mr-auto text-tx no-underline" aria-label="Sewaku, beranda penyewa">
				<Logo ukuran={26} teks={18} />
			</a>
			<nav aria-label="Menu penyewa" class="mr-2 hidden items-center gap-1 lg:flex">
				{#each NAV_PENYEWA as m (m.href)}
					{@const aktif = aktifDi(m, page.url.pathname)}
					<a
						href={m.href}
						aria-current={aktif ? 'page' : undefined}
						class="flex h-10 items-center gap-1.5 rounded-tag px-3 text-kecil font-semibold no-underline {aktif
							? 'bg-nav-tag text-tx'
							: 'text-tx-2 hover:text-tx'}"
					>
						<Ikon nama={m.ikon} ukuran={17} />{m.label}
						{#if lencana[m.href]}<span
								class="rounded-full bg-chip-on px-1.5 font-mono text-mikro leading-4 text-chip-on-tx"
							>
								{lencana[m.href]}<span class="sr-only"> baru</span>
							</span>{/if}
					</a>
				{/each}
			</nav>
			<TombolTema />
			<Button varian="sekunder" ukuran="kecil" onclick={keluar}>
				<Ikon nama="keluar" ukuran={15} />Keluar
			</Button>
		</div>
	</header>
	<main
		id="konten"
		tabindex="-1"
		class="mx-auto w-full max-w-[1040px] px-4 pt-5 pb-[108px] outline-none sm:px-6 lg:pt-8 lg:pb-16"
	>
		{#key page.url.pathname}
			<div use:masuk={{ pilih: ':scope > .halaman > *' }}>{@render children()}</div>
		{/key}
	</main>
	<NavBawah menu={NAV_PENYEWA} {lencana} />
{/if}

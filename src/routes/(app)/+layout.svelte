<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { masuk } from '$lib/motion';
	import { muat } from '$lib/stores/muat.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import NavBawah from '$lib/ui/shell/NavBawah.svelte';
	import Sidebar from '$lib/ui/shell/Sidebar.svelte';

	let { children } = $props();

	// Rute yang butuh login diarahkan ke Masuk, lalu kembali ke sini setelah masuk.
	$effect(() => {
		if (!sesi.akun || !toko.data)
			goto(`/masuk?ke=${encodeURIComponent(page.url.pathname + page.url.search)}`, { replaceState: true });
	});

	let ciut = $state(false);
	try {
		ciut = localStorage.getItem('sewain:sidebar-ciut') === '1';
	} catch {
		// abaikan
	}
	muat.picuSekaliPerSesi();
</script>

{#if sesi.akun && toko.data}
	<a
		href="#konten"
		onclick={(e) => {
			// Pindahkan fokus, bukan hanya menggulir, supaya Tab berikutnya mulai dari konten.
			const k = document.getElementById('konten');
			if (!k) return;
			e.preventDefault();
			k.focus();
		}}
		class="sr-only-focusable fixed top-2 left-2 z-50 rounded-md bg-pri-btn px-4 py-3 font-bold text-on-pri"
	>
		Lewati ke konten
	</a>
	<div class="flex min-h-dvh">
		<Sidebar bind:ciut />
		<div class="min-w-0 flex-1">
			{#if toko.demo}
				<p class="m-0 flex justify-center bg-board py-1 font-mono text-mikro tracking-caps text-mu uppercase">
					Data contoh · jam 18.55
				</p>
			{/if}
			{#key page.url.pathname}
				<main
					id="konten"
					tabindex="-1"
					class="mx-auto w-full pb-[120px] outline-none lg:pb-8"
					use:masuk={{ pilih: ':scope > .halaman > *' }}
				>
					{@render children()}
				</main>
			{/key}
		</div>
	</div>
	<NavBawah />
{/if}

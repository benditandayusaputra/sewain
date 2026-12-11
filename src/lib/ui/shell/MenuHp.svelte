<script lang="ts">
	import { goto } from '$app/navigation';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Ikon, { type NamaIkon } from '../Ikon.svelte';
	import PilihGaya from '../PilihGaya.svelte';
	import PilihTema from '../PilihTema.svelte';
	import Sheet from '../Sheet.svelte';

	// Menu lain di HP (navigasi bawah hanya 4 menu).
	let buka = $state(false);
	const tautan: { href: string; label: string; ikon: NamaIkon }[] = [
		{ href: '/tiket', label: 'Tiket sewa', ikon: 'tiket' },
		{ href: '/kalender', label: 'Kalender rak', ikon: 'jadwal' },
		{ href: '/rak', label: 'Barang & komponen', ikon: 'barang' },
		{ href: '/servis', label: 'Servis & perawatan', ikon: 'servis' },
		{ href: '/denda', label: 'Denda & jaminan', ikon: 'denda' },
		{ href: '/pelanggan', label: 'Pelanggan', ikon: 'pelanggan' },
		{ href: '/pengaturan', label: 'Pengaturan toko', ikon: 'pengaturan' },
		{ href: '/tentang', label: 'Tentang dan kredit foto', ikon: 'info' }
	];
</script>

<button
	type="button"
	aria-haspopup="dialog"
	aria-label="Menu lainnya"
	onclick={() => (buka = true)}
	class="flex size-11 items-center justify-center rounded-md text-tx"
>
	<svg
		aria-hidden="true"
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
	>
		<path d="M4 7h16M4 12h16M4 17h10" />
	</svg>
</button>

<Sheet bind:buka judul={toko.data?.toko.nama ?? 'Menu'}>
	<nav aria-label="Menu lainnya">
		<ul class="m-0 grid list-none grid-cols-2 gap-2 p-0">
			{#each tautan as t (t.href)}
				<li>
					<a
						href={t.href}
						onclick={() => (buka = false)}
						class="flex h-12 items-center gap-2.5 rounded-md border border-ln px-3 text-label font-semibold text-tx no-underline hover:bg-slot"
					>
						<Ikon nama={t.ikon} ukuran={18} />{t.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
	<div class="flex flex-col gap-2 rounded-md bg-bg p-2 kaca:bg-slot">
		<PilihTema ringkas={false} />
		<PilihGaya />
	</div>
	<button
		type="button"
		class="flex h-11 items-center justify-center gap-2 rounded-md border border-late-line text-kecil font-semibold text-late-ink"
		onclick={() => {
			buka = false;
			sesi.keluar();
			goto('/masuk');
		}}
	>
		<Ikon nama="keluar" ukuran={18} />Keluar
	</button>
</Sheet>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import TombolTema from '../TombolTema.svelte';
	import Ikon from '../Ikon.svelte';
	import MenuHp from './MenuHp.svelte';

	// Baris kepala HP: konten kiri bebas, lalu tema, cari, dan menu. Disembunyikan di desktop.
	let { kiri }: { kiri: Snippet } = $props();
</script>

<header class="flex items-center justify-between lg:hidden">
	<div class="flex min-w-0 items-center gap-2">{@render kiri()}</div>
	<div class="flex">
		<TombolTema />
		<a
			href="/cari"
			aria-label="Cari barang, penyewa, atau kode tiket"
			class="flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="cari" />
		</a>
		<MenuHp />
	</div>
</header>

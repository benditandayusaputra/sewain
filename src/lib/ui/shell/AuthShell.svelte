<script lang="ts">
	import type { Snippet } from 'svelte';
	import { masuk } from '$lib/motion';
	import Ilustrasi from '../Ilustrasi.svelte';
	import Logo from '../Logo.svelte';
	import PilihGaya from '../PilihGaya.svelte';
	import TombolTema from '../TombolTema.svelte';

	// HP: satu kolom. Tablet: kolom 480 di tengah layar. Desktop (>= 1024): panel brand + ilustrasi di kiri,
	// form maksimal 420 di kanan.
	let {
		jenis,
		judulBrand,
		teksBrand,
		labelIlustrasi,
		children
	}: {
		jenis: 'serah-terima' | 'pasang-label';
		judulBrand: string;
		teksBrand: string;
		labelIlustrasi: string;
		children: Snippet;
	} = $props();
</script>

<div class="flex min-h-dvh flex-col lg:flex-row">
	<aside
		class="material-panel kilau relative hidden flex-col gap-9 overflow-hidden py-10 pr-14 pl-12 lg:flex lg:flex-[1_1_520px] kaca:m-(--lekuk) kaca:rounded-panel"
		aria-label="Tentang Sewain"
	>
		<span
			aria-hidden="true"
			class="absolute inset-y-0 right-[9px] border-r-[1.5px] border-dashed border-perf-board kaca:hidden"
		></span>
		<span
			aria-hidden="true"
			class="absolute inset-y-0 -right-[7px] w-3.5 bg-[radial-gradient(circle,var(--bg)_4.5px,transparent_5px)] bg-size-[14px_18px] bg-repeat-y kaca:hidden"
		></span>
		<Logo ukuran={36} teks={24} />
		<div class="my-auto flex flex-col gap-7">
			<div>
				<p class="m-0 max-w-[480px] font-display text-display">
					{judulBrand}
				</p>
				<p class="m-0 mt-3.5 max-w-[440px] text-sedang text-mu">{teksBrand}</p>
			</div>
			<Ilustrasi {jenis} label={labelIlustrasi} class="w-full max-w-[560px]" />
		</div>
	</aside>
	<main id="konten" class="flex min-w-0 flex-1 flex-col px-5 pt-4 pb-5 lg:flex-[1_1_480px] lg:px-12 lg:py-10">
		<header class="flex items-center justify-between lg:justify-end">
			<span class="lg:hidden"><Logo /></span>
			<span class="flex items-center gap-1">
				<PilihGaya namaDiDesktopSaja />
				<span class="lg:hidden"><TombolTema /></span>
				<span class="hidden lg:block"><TombolTema denganTeks /></span>
			</span>
		</header>
		<div class="flex flex-1 md:items-center md:justify-center">
			<div
				class="halaman-auth flex w-full flex-1 flex-col gap-4 pt-[18px] md:max-w-[480px] md:flex-none md:py-6 lg:max-w-[420px] lg:py-0"
				use:masuk
			>
				{@render children()}
			</div>
		</div>
	</main>
</div>

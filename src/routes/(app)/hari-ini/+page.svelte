<script lang="ts">
	import { kalimatRingkasan, ringkasanHariIni } from '$lib/domain/aturan';
	import { pemakaianRak } from '$lib/domain/kalender';
	import { hariKe } from '$lib/domain/waktu';
	import { tanggalPanjang } from '$lib/format';
	import { fadeMasuk, garisBawah } from '$lib/motion';
	import { muat } from '$lib/stores/muat.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import KalenderRak from '$lib/ui/kalender/KalenderRak.svelte';
	import Logo from '$lib/ui/Logo.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';
	import KepalaHp from '$lib/ui/shell/KepalaHp.svelte';
	import SkeletonBaris from '$lib/ui/skeleton/SkeletonBaris.svelte';
	import SkeletonKalender from '$lib/ui/skeleton/SkeletonKalender.svelte';
	import SkeletonTiket from '$lib/ui/skeleton/SkeletonTiket.svelte';
	import Stempel from '$lib/ui/Stempel.svelte';
	import DaftarHariIni from '$lib/ui/tiket/DaftarHariIni.svelte';
	import DaftarPermintaan from '$lib/ui/tiket/DaftarPermintaan.svelte';

	const k = $derived(kalimatRingkasan(ringkasanHariIni(toko.konteks)));
	const pakai = $derived.by(() => {
		const h = hariKe(toko.sekarang);
		return {
			ini: Math.round(pemakaianRak(toko.konteks, h - 6, 7)),
			lalu: Math.round(pemakaianRak(toko.konteks, h - 13, 7))
		};
	});
	const banding = $derived(
		pakai.ini > pakai.lalu
			? `naik dari ${pakai.lalu}%`
			: pakai.ini < pakai.lalu
				? `turun dari ${pakai.lalu}%`
				: 'sama seperti'
	);
</script>

<svelte:head><title>{toko.data?.toko.nama} · Hari ini · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaHp>
		{#snippet kiri()}
			<Logo />
			<!-- HP sempit (< 380): "Buka 21.00" supaya stempel tidak menimpa ikon. -->
			<Stempel class="ml-1">
				<span class="max-[379px]:hidden">Buka s.d. {toko.data?.toko.jamTutup}</span>
				<span class="min-[380px]:hidden">Buka {toko.data?.toko.jamTutup}</span>
			</Stempel>
		{/snippet}
	</KepalaHp>
	<KepalaDesktop />

	<div>
		<div class="label-seksi lg:hidden">
			{tanggalPanjang(toko.sekarang, false)}
		</div>
		<h1 class="m-0 mt-1 text-h1 lg:mt-0" aria-live="polite">
			{k.awal}{#if k.sorot}<span class="relative inline-block text-late-ink">
					{k.sorot}<span
						aria-hidden="true"
						use:garisBawah
						class="absolute inset-x-0 -bottom-0.5 h-0.5 bg-late-ink lg:-bottom-1"
					></span>
				</span>{/if}{k.akhir}
		</h1>
		<p class="m-0 mt-1.5 hidden text-kecil text-mu lg:block">
			Minggu ini rak terpakai {pakai.ini}%, {banding} minggu lalu.
		</p>
	</div>

	<div class="flex flex-wrap items-start gap-7" aria-busy={muat.aktif}>
		<div class="hidden min-w-0 flex-[999_1_560px] lg:block">
			{#if muat.aktif}
				<div class="h-[42px]"></div>
				<div class="overflow-hidden"><SkeletonKalender /></div>
			{:else}
				<div use:fadeMasuk><KalenderRak /></div>
			{/if}
		</div>
		<aside
			aria-label="Tiket hari ini"
			class="flex w-full min-w-0 flex-col gap-2.5 lg:w-auto lg:flex-[1_1_290px]"
		>
			<h2 class="m-0 hidden text-sedang font-bold lg:block">Tiket hari ini</h2>
			{#if muat.aktif}
				<span class="sr-only">Memuat…</span>
				<div class="flex flex-col gap-[18px]">
					<div class="flex flex-col gap-2">
						<div class="h-4"></div>
						<SkeletonTiket />
					</div>
					<div>
						<div class="h-5"></div>
						<SkeletonBaris />
					</div>
				</div>
			{:else}
				<DaftarPermintaan />
				<div use:fadeMasuk class="lg:hidden"><DaftarHariIni /></div>
				<div use:fadeMasuk class="hidden lg:block"><DaftarHariIni varian="panel" /></div>
			{/if}
		</aside>
	</div>
</div>

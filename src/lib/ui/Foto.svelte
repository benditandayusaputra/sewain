<script lang="ts">
	import { fadeMasuk } from '$lib/motion';
	import Ikon from './Ikon.svelte';

	// Foto dengan srcset (versi -480.webp), lazy, skeleton saat memuat, dan placeholder saat gagal.
	// Wadah menentukan ukuran (aspect-ratio atau tinggi tetap), jadi tidak ada lompatan tata letak.
	let {
		src,
		alt,
		sizes = '(min-width: 1024px) 240px, 50vw',
		lazy = true,
		class: kelas = '',
		redup = false
	}: {
		src?: string | null;
		alt: string;
		sizes?: string;
		lazy?: boolean;
		class?: string;
		redup?: boolean;
	} = $props();

	let status = $state<'muat' | 'ok' | 'gagal'>('muat');
	let img = $state<HTMLImageElement>();
	const srcset = $derived(
		src && src.endsWith('.webp') && src.startsWith('/')
			? `${src.replace(/\.webp$/, '-480.webp')} 480w, ${src} 1200w`
			: undefined
	);

	$effect(() => {
		void src;
		status = src ? 'muat' : 'gagal';
	});
	$effect(() => {
		// Gambar dari cache bisa sudah selesai sebelum handler terpasang.
		if (img?.complete && img.naturalWidth > 0) status = 'ok';
	});
</script>

<div class="relative overflow-hidden bg-slot {kelas}" aria-busy={status === 'muat' ? 'true' : undefined}>
	{#if src && status !== 'gagal'}
		<img
			bind:this={img}
			{src}
			{srcset}
			sizes={srcset ? sizes : undefined}
			{alt}
			loading={lazy ? 'lazy' : 'eager'}
			decoding="async"
			onload={() => (status = 'ok')}
			onerror={() => (status = 'gagal')}
			class="absolute inset-0 size-full object-cover transition-opacity duration-200 motion-reduce:transition-none {status ===
			'ok'
				? redup
					? 'opacity-60'
					: 'opacity-100'
				: 'opacity-0'}"
		/>
	{/if}
	{#if status === 'muat'}
		<div class="skeleton absolute inset-0" aria-hidden="true"></div>
		<span class="sr-only">Memuat foto…</span>
	{:else if status === 'gagal'}
		<div
			use:fadeMasuk
			class="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[11px] text-mu"
		>
			<Ikon nama="kamera" ukuran={20} />
			<span>Foto belum ada</span>
		</div>
	{/if}
</div>

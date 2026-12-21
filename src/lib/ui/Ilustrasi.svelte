<script lang="ts" module>
	// SVG dimuat per jenis saat dibutuhkan (tidak masuk bundel awal). Disimpan supaya cukup sekali.
	const muat = import.meta.glob('../../../static/ilustrasi/*.svg', {
		query: '?raw',
		import: 'default'
	}) as Record<string, () => Promise<string>>;
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- cache modul, bukan state tampilan
	const cache = new Map<string, Promise<[string, string]>>();
	function ambil(jenis: string) {
		if (!cache.has(jenis)) {
			const dasar = `../../../static/ilustrasi/${jenis}`;
			cache.set(jenis, Promise.all([muat[`${dasar}-terang.svg`](), muat[`${dasar}-gelap.svg`]()]));
		}
		return cache.get(jenis)!;
	}
</script>

<script lang="ts">
	import { ilustrasi } from '$lib/motion';

	// Ilustrasi buatan sendiri, inline supaya bagiannya bisa dianimasikan (A15). Versi terang dan gelap
	// dirender dua-duanya; CSS menampilkan yang cocok dengan tema. Wadah memakai rasio viewBox supaya
	// tidak ada lompatan tata letak saat SVG datang.
	let {
		jenis,
		viewBox = '0 0 480 340',
		label,
		class: kelas = ''
	}: { jenis: 'serah-terima' | 'pasang-label'; viewBox?: string; label: string; class?: string } = $props();

	const rasio = $derived.by(() => {
		const [, , w, h] = viewBox.split(/\s+/).map(Number);
		return `${w} / ${h}`;
	});
	let svg = $state<[string, string] | null>(null);
	$effect(() => {
		let aktif = true;
		ambil(jenis).then((x) => aktif && (svg = x));
		return () => (aktif = false);
	});

	const siapkan = (s: string) =>
		s
			.replace(/<\?xml[^>]*>/, '')
			.replace(/xmlns:c2pa="[^"]*"/, '')
			.replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`)
			.replace(
				'<svg ',
				'<svg aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto" '
			);
	// Label oranye yang tergantung di rak dan centang di kartu kelengkapan.
	const pilih = $derived(
		jenis === 'serah-terima'
			? {
					label: 'path[d^="M57 108h14"], path[d^="M260 270h16"]',
					centang: 'path[d^="M208.5"]',
					kartu: 'rect[x="196"][y="104"]'
				}
			: {
					label:
						'path[d^="M75 128h14"], path[d^="M121 128h14"], path[d^="M164 128h14"], path[d^="M255 120h14"]',
					centang: 'path[d^="M360 212"]'
				}
	);
</script>

<div
	role="img"
	aria-label={label}
	class="bg-board leading-[0] kaca:bg-transparent {kelas}"
	style="aspect-ratio: {rasio}"
>
	{#if svg}
		<div use:ilustrasi={pilih}>
			<!-- eslint-disable svelte/no-at-html-tags -- SVG statis milik sendiri dari folder static -->
			<span class="tema-terang-saja">{@html siapkan(svg[0])}</span>
			<span class="tema-gelap-saja">{@html siapkan(svg[1])}</span>
			<!-- eslint-enable svelte/no-at-html-tags -->
		</div>
	{/if}
</div>

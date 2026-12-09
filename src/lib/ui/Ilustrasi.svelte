<script lang="ts">
	import { ilustrasi } from '$lib/motion';
	import serahTerang from '../../../static/ilustrasi/serah-terima-terang.svg?raw';
	import serahGelap from '../../../static/ilustrasi/serah-terima-gelap.svg?raw';
	import labelTerang from '../../../static/ilustrasi/pasang-label-terang.svg?raw';
	import labelGelap from '../../../static/ilustrasi/pasang-label-gelap.svg?raw';

	// Ilustrasi buatan sendiri, inline supaya bagiannya bisa dianimasikan (A15).
	// Versi terang dan gelap dirender dua-duanya; CSS menampilkan yang cocok dengan tema.
	let {
		jenis,
		viewBox,
		label,
		class: kelas = ''
	}: { jenis: 'serah-terima' | 'pasang-label'; viewBox?: string; label: string; class?: string } = $props();

	const sumber = $derived(jenis === 'serah-terima' ? [serahTerang, serahGelap] : [labelTerang, labelGelap]);
	const siapkan = (svg: string) => {
		let s = svg.replace(/<\?xml[^>]*>/, '').replace(/xmlns:c2pa="[^"]*"/, '');
		if (viewBox) s = s.replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`);
		return s.replace(
			'<svg ',
			'<svg aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto" '
		);
	};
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

<div role="img" aria-label={label} class="leading-[0] {kelas}" use:ilustrasi={pilih}>
	<!-- eslint-disable svelte/no-at-html-tags -- SVG statis milik sendiri dari folder static -->
	<span class="tema-terang-saja">{@html siapkan(sumber[0])}</span>
	<span class="tema-gelap-saja">{@html siapkan(sumber[1])}</span>
	<!-- eslint-enable svelte/no-at-html-tags -->
</div>

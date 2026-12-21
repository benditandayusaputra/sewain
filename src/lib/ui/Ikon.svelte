<script lang="ts" module>
	// Ikon garis dari export desain (stroke currentColor). Ikon lain memakai Lucide.
	export const IKON = {
		meja: '<path d="M3 5h18v4H3z"/><path d="M5 9v11M19 9v11M9 13h6"/>',
		jadwal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
		barang: '<path d="M3 10 10.5 2.5H21v10.5L13.5 20.5z"/><circle cx="16.5" cy="7" r="1.5"/>',
		modal: '<path d="M4 20V11M10 20V5M16 20v-6M2 20h20"/>',
		// Lucide "bell" (ISC), untuk menu Kabar penyewa.
		lonceng:
			'<path d="M10.27 21a2 2 0 0 0 3.46 0"/><path d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"/>',
		tiket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM15 7v2M15 11v2M15 15v2"/>',
		servis:
			'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
		denda: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
		pelanggan:
			'<path d="M9 4.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M21 20a5 5 0 0 0-3.5-4.8"/>',
		wa: '<path d="M4 20l1.4-4.2A8 8 0 1 1 8.2 18.6z"/>',
		cari: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
		temaSistem: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
		monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
		terang:
			'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
		gelap: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
		kanan: '<path d="m9 18 6-6-6-6"/>',
		kiri: '<path d="m15 18-6-6 6-6"/>',
		bawah: '<path d="m6 9 6 6 6-6"/>',
		atasBawah: '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
		panah: '<path d="M5 12h14M13 6l6 6-6 6"/>',
		mata: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
		mataTutup:
			'<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
		seru: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
		sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
		kamera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
		tambah: '<path d="M12 5v14M5 12h14"/>',
		tutup: '<path d="M6 6l12 12M18 6 6 18"/>',
		centang: '<path d="m5 12 5 5 9-10"/>',
		kurang: '<path d="M5 12h14"/>',
		keluar: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
		pengaturan:
			'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
		info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
		paket: '<path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10"/>',
		putarKiri: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
		putarKanan: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
		bingkai:
			'<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>',
		main: '<path d="M7 4v16l13-8z"/>',
		jeda: '<path d="M8 4v16M16 4v16"/>',
		kubus: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
		gambar:
			'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
		kisi: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
	} as const;
	export type NamaIkon = keyof typeof IKON;
</script>

<script lang="ts">
	let {
		nama,
		ukuran = 20,
		tebal = 1.8,
		class: kelas = ''
	}: { nama: NamaIkon; ukuran?: number; tebal?: number; class?: string } = $props();
</script>

<svg
	aria-hidden="true"
	width={ukuran}
	height={ukuran}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width={tebal}
	stroke-linecap="round"
	stroke-linejoin="round"
	class="shrink-0 {kelas}"
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- path statis dari peta di atas -->
	{@html IKON[nama]}
</svg>

<script lang="ts">
	import { rupiah } from '$lib/format';
	import { hitung, pantul } from '$lib/motion';
	import Ikon from '../Ikon.svelte';

	// Bar total berbentuk tiket (A8): angka dihitung, bar memantul saat item bertambah.
	let {
		jumlah,
		hari,
		total,
		href,
		aksi = 'Buat tiket'
	}: { jumlah: number; hari: number; total: number; href: string; aksi?: string } = $props();
	let bar = $state<HTMLElement>();
	let sebelum = 0;
	$effect(() => {
		if (jumlah > sebelum) pantul(bar);
		sebelum = jumlah;
	});
</script>

<div
	bind:this={bar}
	class="fixed inset-x-3.5 bottom-[90px] z-20 mx-auto flex h-16 max-w-[692px] items-center gap-2.5 rounded-md bg-pri-btn pr-2.5 pl-[18px] text-on-pri lg:sticky lg:bottom-4 lg:mx-0 lg:max-w-[560px] lg:self-end"
>
	<span aria-hidden="true" class="absolute top-6 -left-2 size-4 rounded-full bg-bg"></span>
	<span aria-hidden="true" class="absolute top-6 -right-2 size-4 rounded-full bg-bg"></span>
	<div role="status" class="min-w-0 flex-1 leading-tight">
		<div class="text-ket opacity-90">{jumlah} barang · {hari} hari</div>
		<div class="font-mono text-judul font-semibold">
			<span aria-hidden="true" use:hitung={{ nilai: total, format: rupiah }}></span>
			<span class="sr-only">total {rupiah(total)}</span>
		</div>
	</div>
	<a
		{href}
		class="flex h-11 items-center gap-1.5 rounded-sm bg-sf px-4 text-kecil font-bold text-pri-ink no-underline"
	>
		{aksi}<Ikon nama="panah" ukuran={16} tebal={2.2} />
	</a>
</div>

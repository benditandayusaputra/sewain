<script lang="ts">
	import { persenBalikModal } from '$lib/domain/aturan';
	import { ribu, rupiah } from '$lib/format';
	import { hitung, isiBar, stagger } from '$lib/motion';
	import { toko } from '$lib/stores/toko.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import KodeUnit from '$lib/ui/KodeUnit.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';
	import KepalaHp from '$lib/ui/shell/KepalaHp.svelte';

	const d = $derived(toko.data!);
	let urut = $state<'persen-tinggi' | 'persen-rendah' | 'pendapatan'>('persen-tinggi');

	const baris = $derived(
		d.units
			.map((u) => ({ u, ...persenBalikModal(u, d.tiket, d.paket, d.units) }))
			.sort((a, b) =>
				urut === 'persen-rendah'
					? a.persen - b.persen
					: urut === 'pendapatan'
						? b.pendapatan - a.pendapatan
						: b.persen - a.persen
			)
	);
	const total = $derived({
		pendapatan: baris.reduce((s, b) => s + b.pendapatan, 0),
		modal: baris.reduce((s, b) => s + b.u.hargaBeli, 0),
		lunas: baris.filter((b) => b.persen >= 100).length
	});
	const persenToko = $derived(total.modal ? (total.pendapatan / total.modal) * 100 : 0);
	const terbaik = $derived([...baris].sort((a, b) => b.persen - a.persen)[0]);
	const terendah = $derived([...baris].sort((a, b) => a.persen - b.persen)[0]);
</script>

<svelte:head><title>Balik modal · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaHp>
		{#snippet kiri()}<h1 class="m-0 text-2xl font-extrabold tracking-[-0.02em]">Balik modal</h1>{/snippet}
	</KepalaHp>
	<KepalaDesktop />
	<div>
		<h1 class="m-0 hidden text-[28px] font-extrabold tracking-[-0.02em] lg:block">Balik modal</h1>
		{#if terbaik && terendah && baris.length > 1}
			<p class="m-0 text-[15px] leading-snug lg:mt-1 lg:text-base">
				<strong>{terbaik.u.nama}</strong> paling cepat balik modal ({Math.round(terbaik.persen)}%).
				<strong>{terendah.u.nama}</strong>
				paling lambat ({Math.round(terendah.persen)}%).
			</p>
		{/if}
	</div>

	<dl class="m-0 grid grid-cols-2 gap-2 lg:grid-cols-4">
		{#each [{ l: 'Pendapatan sewa', v: total.pendapatan, f: rupiah }, { l: 'Harga beli semua unit', v: total.modal, f: rupiah }, { l: 'Balik modal toko', v: Math.round(persenToko), f: (n: number) => `${n}%` }, { l: 'Unit sudah balik modal', v: total.lunas, f: (n: number) => `${n} dari ${baris.length}` }] as k (k.l)}
			<div class="flex flex-col gap-1 rounded-md border border-ln bg-sf px-3.5 py-3">
				<dt class="text-xs text-mu">{k.l}</dt>
				<dd class="m-0 font-mono text-lg font-semibold">
					<span aria-hidden="true" use:hitung={{ nilai: k.v, format: k.f, dari: 0 }}></span><span
						class="sr-only"
					>
						{k.f(k.v)}
					</span>
				</dd>
			</div>
		{/each}
	</dl>

	<section aria-labelledby="judul-unit" class="flex flex-col gap-2">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<h2 id="judul-unit" class="label-seksi m-0 font-normal">Per unit</h2>
			<div role="group" aria-label="Urutkan" class="flex gap-1.5">
				<Chip aktif={urut === 'persen-tinggi'} onclick={() => (urut = 'persen-tinggi')}>Tertinggi</Chip>
				<Chip aktif={urut === 'persen-rendah'} onclick={() => (urut = 'persen-rendah')}>Terendah</Chip>
				<Chip aktif={urut === 'pendapatan'} onclick={() => (urut = 'pendapatan')}>Pendapatan</Chip>
			</div>
		</div>
		{#if !baris.length}
			<EmptyState judul="Belum ada unit" teks="Tambahkan unit beserta harga belinya di Barang & komponen." />
		{:else}
			<ul class="m-0 flex list-none flex-col p-0" use:stagger>
				{#each baris as b (b.u.id)}
					<li
						class="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 border-t border-ln py-3 last:border-b lg:grid-cols-[260px_1fr_150px]"
					>
						<a
							href="/rak/{b.u.kode}"
							class="flex min-w-0 items-center gap-2 text-tx no-underline hover:underline"
						>
							<KodeUnit kode={b.u.kode} /><span class="truncate text-sm font-semibold">{b.u.nama}</span>
						</a>
						<span
							class="text-right font-mono text-base font-semibold lg:order-3 {b.persen >= 100
								? 'text-ok'
								: ''}"
						>
							<span
								aria-hidden="true"
								use:hitung={{ nilai: Math.round(b.persen), format: (n) => `${n}%`, dari: 0 }}
							></span>
							<span class="sr-only">{Math.round(b.persen)} persen</span>
						</span>
						<div class="col-span-2 flex flex-col gap-1 lg:order-2 lg:col-span-1">
							<div
								class="relative h-2 overflow-hidden rounded-[4px] bg-ln"
								role="img"
								aria-label="Balik modal {Math.round(b.persen)} persen"
							>
								<div
									class="absolute inset-0 rounded-[4px] {b.persen >= 100 ? 'bg-ok' : 'bg-tx-2'}"
									use:isiBar={b.persen}
								></div>
							</div>
							<span class="font-mono text-[11px] text-mu">
								{rupiah(b.pendapatan)} dari {rupiah(b.u.hargaBeli)} · tarif {ribu(
									b.u.tarifHarian
								)}/hari{b.persen < 100 && b.u.tarifHarian
									? ` · kurang ±${Math.ceil((b.u.hargaBeli - b.pendapatan) / b.u.tarifHarian)} hari sewa`
									: ''}
							</span>
						</div>
					</li>
				{/each}
			</ul>
			<p class="m-0 text-xs text-mu">
				Pendapatan dihitung dari baris sewa tiket yang sudah berjalan. Sewa paket dibagi ke unit isinya
				sebanding tarif harian.
			</p>
		{/if}
	</section>

	<nav aria-label="Uang dan orang" class="grid grid-cols-2 gap-2 lg:hidden">
		<a
			href="/denda"
			class="flex h-12 items-center gap-2 rounded-md border border-ln bg-sf px-3 text-[13px] font-semibold text-tx no-underline"
		>
			<Ikon nama="denda" ukuran={18} />Denda &amp; jaminan
		</a>
		<a
			href="/pelanggan"
			class="flex h-12 items-center gap-2 rounded-md border border-ln bg-sf px-3 text-[13px] font-semibold text-tx no-underline"
		>
			<Ikon nama="pelanggan" ukuran={18} />Pelanggan
		</a>
	</nav>
</div>

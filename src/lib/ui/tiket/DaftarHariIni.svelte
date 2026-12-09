<script lang="ts">
	import { hitungDendaTelat, hitungTagihan, ringkasanHariIni, tarifTiket } from '$lib/domain/aturan';
	import { durasi, jam, rupiah, tautanWa } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { fotoTiket, jumlahKomponen, namaBarang, pesanPengingat } from '$lib/tampil';
	import { toko } from '$lib/stores/toko.svelte';
	import { hariSewa } from '$lib/domain/aturan';
	import EmptyState from '../EmptyState.svelte';
	import Foto from '../Foto.svelte';
	import Ikon from '../Ikon.svelte';
	import TiketCard from '../TiketCard.svelte';

	// HP: kartu dengan foto. Panel desktop "Tiket hari ini": ringkas tanpa foto, aksi Terima di baris.
	let { varian = 'hp' }: { varian?: 'hp' | 'panel' } = $props();
	const panel = $derived(varian === 'panel');
	const d = $derived(toko.data!);
	const r = $derived(ringkasanHariIni(toko.konteks));
	const label = 'font-mono tracking-[0.06em] uppercase';
</script>

{#snippet kartuTelat(t: (typeof r.belumKembali)[number])}
	{@const nama = toko.nama(t.pelangganId)}
	{@const lewat = toko.sekarang - Date.parse(t.janjiBalik)}
	{@const denda = hitungDendaTelat(t.janjiBalik, toko.sekarang, d.toko, tarifTiket(t, d.units, d.paket))}
	{@const wa = toko.pelanggan(t.pelangganId)?.wa ?? ''}
	<TiketCard telat data-tiket={t.nomor}>
		{#snippet atas()}
			<div class="flex gap-3 {panel ? 'px-3.5 py-3' : 'p-3'}">
				{#if !panel}<Foto
						src={fotoTiket(t, d)}
						alt=""
						class="size-14 shrink-0 rounded-sm"
						sizes="56px"
					/>{/if}
				<div class="flex min-w-0 flex-1 flex-col gap-0.5">
					<span class="font-bold {panel ? 'text-[15px]' : 'text-base'}">
						{namaBarang(t, d)}{panel ? ` · ${nama}` : ''}
					</span>
					<span class="text-[13px] text-mu">
						{#if panel}Janji balik <span class="font-mono">{jam(t.janjiBalik)}</span> · {jumlahKomponen(t, d)} komponen
							· {t.jaminan.jenis}
						{:else}{nama} · janji balik <span class="font-mono">{jam(t.janjiBalik)}</span>{/if}
					</span>
					<span class="text-[13px] font-bold text-late-ink">
						Lewat {durasi(lewat)}{panel && denda.jumlah ? `, denda ${rupiah(denda.jumlah)}` : ''}
					</span>
				</div>
			</div>
		{/snippet}
		{#snippet bawah()}
			<div class="flex items-center gap-2 {panel ? 'px-3.5 py-2.5' : 'px-3 py-2.5'}">
				<span class="flex-1 font-mono text-[11px] text-mu">
					{t.nomor}{panel ? '' : ` · ${t.jaminan.jenis}`}
				</span>
				<a
					href={tautanWa(wa, pesanPengingat(t, d, nama))}
					target="_blank"
					rel="noopener"
					class="flex items-center gap-1.5 rounded-sm border border-ln px-3 text-[13px] font-semibold text-tx no-underline hover:bg-slot {panel
						? 'h-9'
						: 'h-10'}"
					aria-label="Chat WA {nama} (buka WhatsApp)"
				>
					<Ikon nama="wa" ukuran={16} />Chat WA
				</a>
				<a
					href="/terima/{t.nomor}"
					class="flex items-center rounded-sm bg-pri-btn px-3.5 text-[13px] font-bold text-on-pri no-underline {panel
						? 'h-9'
						: 'h-10'}"
				>
					{panel ? 'Terima' : 'Terima barang'}<span class="sr-only">
						&nbsp;{namaBarang(t, d)} dari {nama}
					</span>
				</a>
			</div>
		{/snippet}
	</TiketCard>
{/snippet}

{#snippet kartuBaris(
	t: (typeof r.kembaliNanti)[number],
	aksi: 'Terima' | 'Serahkan',
	waktu: string,
	sub: string
)}
	{@const href = aksi === 'Terima' ? `/terima/${t.nomor}` : `/serahkan/${t.nomor}`}
	<div class="flex rounded-md border border-ln bg-sf" data-tiket={t.nomor}>
		<a
			href="/tiket/{t.nomor}"
			class="flex min-w-0 flex-1 items-center gap-3 px-3.5 text-tx no-underline {panel ? 'py-2.5' : 'py-3'}"
		>
			<span class="font-mono text-[15px]">{waktu}</span>
			<span class="flex min-w-0 flex-col">
				<span class="text-[13px] font-semibold md:text-sm {panel ? '' : 'truncate'}">
					{namaBarang(t, d, true)} · {toko.nama(t.pelangganId)}
				</span>
				<span class="text-xs text-mu">{sub}</span>
			</span>
		</a>
		<div class="flex items-center border-l-[1.5px] border-dashed border-ln px-1.5">
			<a
				{href}
				class="flex items-center rounded-sm px-2.5 text-[13px] font-bold text-tx no-underline hover:bg-slot {panel
					? 'h-9 font-semibold'
					: 'h-10'}"
			>
				{aksi}<span class="sr-only">&nbsp;{namaBarang(t, d)}</span>
			</a>
		</div>
	</div>
{/snippet}

<div class="flex flex-col {panel ? 'gap-2.5' : 'gap-[18px]'}">
	{#if r.belumKembali.length}
		<section aria-label="Belum kembali" class="flex flex-col gap-2">
			<h2 class="m-0 {label} text-late-ink {panel ? 'text-[10px]' : 'text-[11px] font-normal'}">
				Belum kembali
			</h2>
			<div class="flex flex-col gap-2" use:stagger>
				{#each r.belumKembali as t (t.id)}{@render kartuTelat(t)}{/each}
			</div>
		</section>
	{/if}

	<section aria-label="Kembali nanti" class="flex flex-col {panel ? 'gap-2 pt-1.5' : ''}">
		<h2 class="m-0 {label} font-normal text-mu {panel ? 'text-[10px]' : 'pb-1 text-[11px]'}">
			Kembali nanti
		</h2>
		{#if !r.kembaliNanti.length}
			<p class="m-0 border-t border-ln py-3 text-[13px] text-mu">
				Tidak ada lagi yang dijadwalkan kembali hari ini.
			</p>
		{:else if panel}
			<div class="flex flex-col gap-2" use:stagger>
				{#each r.kembaliNanti as t (t.id)}{@render kartuBaris(
						t,
						'Terima',
						jam(t.janjiBalik),
						`${jumlahKomponen(t, d)} komponen · ${t.jaminan.jenis}`
					)}{/each}
			</div>
		{:else}
			<ul class="m-0 list-none p-0" use:stagger>
				{#each r.kembaliNanti as t, i (t.id)}
					<li>
						<a
							href="/tiket/{t.nomor}"
							class="grid h-[54px] grid-cols-[52px_1fr_16px] items-center gap-2.5 border-t border-ln text-tx no-underline {i ===
							r.kembaliNanti.length - 1
								? 'border-b'
								: ''}"
						>
							<span class="font-mono text-[15px]">{jam(t.janjiBalik)}</span>
							<span class="flex min-w-0 flex-col">
								<span class="truncate text-sm font-semibold">
									{namaBarang(t, d, true)} · {toko.nama(t.pelangganId)}
								</span>
								<span class="text-xs text-mu">
									{jumlahKomponen(t, d)} komponen · jaminan {t.jaminan.jenis}
								</span>
							</span>
							<span class="text-mu"><Ikon nama="kanan" ukuran={16} tebal={2} /></span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section aria-label="Keluar hari ini" class="flex flex-col gap-2 {panel ? 'pt-1.5' : ''}">
		<h2 class="m-0 {label} font-normal text-mu {panel ? 'text-[10px]' : 'text-[11px]'}">Keluar hari ini</h2>
		{#if !r.keluarHariIni.length}
			<EmptyState
				ringkas
				ikon="tiket"
				judul="Belum ada yang diambil hari ini"
				teks="Buat tiket dari katalog Barang saat ada penyewa datang."
			/>
		{:else}
			<div class="flex flex-col gap-2" use:stagger>
				{#each r.keluarHariIni as t (t.id)}
					{@const tg = hitungTagihan(t.tagihan, t.pembayaran)}
					{@render kartuBaris(
						t,
						'Serahkan',
						jam(t.ambil),
						`${hariSewa(t.ambil, t.janjiBalik)} hari · ${tg.status === 'lunas' ? 'lunas' : tg.dibayar ? `DP ${rupiah(tg.dibayar)}${panel ? '' : ' masuk'}` : 'belum bayar'}`
					)}
				{/each}
			</div>
		{/if}
	</section>
</div>

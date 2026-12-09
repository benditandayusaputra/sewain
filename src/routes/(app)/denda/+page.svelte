<script lang="ts">
	import { hitungTagihan, isTelat } from '$lib/domain/aturan';
	import { jam, rupiah, tanggal } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { namaBarang } from '$lib/tampil';
	import { toko } from '$lib/stores/toko.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';
	import Uang from '$lib/ui/Uang.svelte';

	const d = $derived(toko.data!);
	const ditahan = $derived(
		d.tiket
			.filter((t) => t.status !== 'batal' && !t.jaminan.dikembalikanPada)
			.sort((a, b) => Date.parse(a.janjiBalik) - Date.parse(b.janjiBalik))
	);
	const denda = $derived(
		d.tiket
			.filter((t) => t.tagihan.some((b) => b.jenis === 'telat' || b.jenis === 'ganti' || b.jenis === 'rusak'))
			.sort((a, b) => Date.parse(b.kembaliPada ?? b.janjiBalik) - Date.parse(a.kembaliPada ?? a.janjiBalik))
	);
	const totalJenis = $derived.by(() => {
		const m = { telat: 0, ganti: 0, rusak: 0 };
		for (const t of denda)
			for (const b of t.tagihan) if (b.jenis in m) m[b.jenis as keyof typeof m] += b.jumlah;
		return m;
	});
	const belumLunas = $derived(
		d.tiket.filter((t) => t.status !== 'batal' && hitungTagihan(t.tagihan, t.pembayaran).sisa > 0)
	);
</script>

<svelte:head><title>Denda &amp; jaminan · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaDesktop />
	<h1 class="m-0 text-2xl font-extrabold tracking-[-0.02em] lg:text-[28px]">Denda &amp; jaminan</h1>

	<section aria-labelledby="judul-jaminan" class="flex flex-col gap-2">
		<h2 id="judul-jaminan" class="label-seksi m-0 font-normal">Jaminan masih ditahan · {ditahan.length}</h2>
		{#if !ditahan.length}
			<EmptyState ringkas ikon="denda" judul="Tidak ada jaminan yang ditahan" />
		{:else}
			<ul class="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2" use:stagger>
				{#each ditahan as t (t.id)}
					{@const telat = isTelat(t, toko.sekarang, d.toko.toleransiMenit)}
					<li>
						<a
							href="/tiket/{t.nomor}"
							class="flex items-center gap-3 rounded-md border bg-sf px-3.5 py-3 text-tx no-underline hover:bg-slot {telat
								? 'border-late-line'
								: 'border-ln'}"
						>
							<span
								class="flex size-11 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-stamp font-mono text-xs font-semibold text-stamp"
							>
								{#if t.jaminan.jenis === 'lainnya'}<span aria-hidden="true">LAIN</span><span class="sr-only">
										lainnya
									</span>{:else}{t.jaminan.jenis}{/if}
							</span>
							<span class="flex min-w-0 flex-1 flex-col">
								<span class="text-sm font-semibold">{t.jaminan.atasNama}</span>
								<span class="truncate text-xs text-mu">
									{namaBarang(t, d)} · <span class="font-mono">{t.nomor}</span>
								</span>
							</span>
							<span class="text-right text-xs {telat ? 'font-bold text-late-ink' : 'text-mu'}">
								{telat
									? 'belum kembali'
									: t.status === 'dipesan'
										? `ambil ${tanggal(t.ambil)}`
										: `balik ${tanggal(t.janjiBalik)} ${jam(t.janjiBalik)}`}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	{#if belumLunas.length}
		<section aria-labelledby="judul-lunas" class="flex flex-col gap-2">
			<h2 id="judul-lunas" class="label-seksi m-0 font-normal">Belum lunas · {belumLunas.length}</h2>
			<ul class="m-0 flex list-none flex-col p-0">
				{#each belumLunas as t (t.id)}
					{@const tg = hitungTagihan(t.tagihan, t.pembayaran)}
					<li class="border-t border-ln last:border-b">
						<a
							href="/tiket/{t.nomor}"
							class="flex min-h-12 items-center gap-3 text-sm text-tx no-underline hover:underline"
						>
							<span class="font-mono text-xs text-mu">{t.nomor}</span><span class="flex-1">
								{toko.nama(t.pelangganId)}
							</span>
							<span class="text-xs text-mu">
								{tg.status === 'DP' ? `DP ${rupiah(tg.dibayar)}` : 'belum bayar'}, sisa
							</span><Uang nilai={tg.sisa} class="text-sm font-semibold" />
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section aria-labelledby="judul-denda" class="flex flex-col gap-2">
		<h2 id="judul-denda" class="label-seksi m-0 font-normal">Denda dan ganti rugi</h2>
		<dl class="m-0 grid grid-cols-3 gap-2">
			{#each [['Telat', totalJenis.telat], ['Ganti komponen', totalJenis.ganti], ['Kerusakan', totalJenis.rusak]] as [l, v] (l)}
				<div class="rounded-md border border-ln bg-sf px-3 py-2.5">
					<dt class="text-xs text-mu">{l}</dt>
					<dd class="m-0 font-mono text-sm font-semibold">{rupiah(Number(v))}</dd>
				</div>
			{/each}
		</dl>
		{#if !denda.length}
			<EmptyState
				ringkas
				ikon="denda"
				judul="Belum ada denda"
				teks="Denda telat dan ganti komponen muncul di sini setelah barang diterima."
			/>
		{:else}
			<ul class="m-0 flex list-none flex-col p-0" use:stagger>
				{#each denda.slice(0, 40) as t (t.id)}
					<li class="border-t border-ln last:border-b">
						<a
							href="/tiket/{t.nomor}"
							class="flex flex-col gap-0.5 py-2.5 text-tx no-underline hover:bg-slot"
						>
							<span class="flex items-baseline justify-between gap-2 text-sm">
								<span class="font-semibold">{toko.nama(t.pelangganId)} · {namaBarang(t, d)}</span><span
									class="font-mono text-xs text-mu"
								>
									{t.nomor}
								</span>
							</span>
							{#each t.tagihan.filter((b) => b.jenis !== 'sewa') as b, i (i)}
								<span class="flex justify-between font-mono text-xs">
									<span class="text-mu uppercase">{b.label}</span><span>
										{b.jumlah.toLocaleString('id-ID')}
									</span>
								</span>
							{/each}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { hariSewa, hitungTagihan, statusTiket } from '$lib/domain/aturan';
	import { iso } from '$lib/domain/waktu';
	import { durasi, jam, tanggal, tautanWa } from '$lib/format';
	import { stagger } from '$lib/motion';
	import {
		fotoTiket,
		kodeBarang,
		komponenTiket,
		namaBarang,
		pesanNota,
		pesanPengingat,
		unitTiket
	} from '$lib/tampil';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';
	import Stempel from '$lib/ui/Stempel.svelte';
	import Nota from '$lib/ui/tiket/Nota.svelte';
	import TiketCard from '$lib/ui/TiketCard.svelte';

	const d = $derived(toko.data!);
	const t = $derived(toko.tiket(page.params.nomor ?? ''));
	// M9: tiket yang lahir dari booking penyewa.
	const asal = $derived(t?.permintaanId ? toko.permintaan.find((p) => p.id === t.permintaanId) : undefined);
	const status = $derived(t ? statusTiket(t, toko.sekarang, d.toko.toleransiMenit) : null);
	const pel = $derived(t ? toko.pelanggan(t.pelangganId) : undefined);
	const tg = $derived(t ? hitungTagihan(t.tagihan, t.pembayaran) : null);
	let konfirmasiBatal = $state(false);

	const STATUS: Record<string, { teks: string; kelas: string }> = {
		dipesan: { teks: 'Dipesan', kelas: 'border-book text-mu border-dashed' },
		'di-luar': { teks: 'Di luar', kelas: 'border-rent text-tx' },
		telat: { teks: 'Belum kembali', kelas: 'border-late text-late-ink' },
		selesai: { teks: 'Selesai', kelas: 'border-ok text-ok' },
		batal: { teks: 'Batal', kelas: 'border-ln-2 text-mu' }
	};

	function batalkan() {
		if (!t) return;
		const ok = toko.ubah((x) => {
			const tk = x.tiket.find((y) => y.id === t.id)!;
			tk.status = 'batal';
			tk.jaminan.dikembalikanPada = iso(toko.sekarang);
		});
		konfirmasiBatal = false;
		if (ok) toast.tampil(`Tiket ${t.nomor} dibatalkan. Unitnya kembali bisa disewa.`, 'ok');
	}
</script>

<svelte:head>
	<title>{t ? `${t.nomor} · ${namaBarang(t, d)}` : 'Tiket tidak ditemukan'} · Sewain</title>
</svelte:head>

<div class="halaman max-w-[720px]! lg:mx-0! {t ? 'lg:max-w-none!' : ''}">
	<header class="flex items-center gap-2">
		<button
			type="button"
			aria-label="Kembali"
			onclick={() => (history.length > 1 ? history.back() : goto('/hari-ini'))}
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</button>
		<h1 class="m-0 flex-1 text-h2">
			Tiket <span class="font-mono">{page.params.nomor}</span>
		</h1>
		{#if status}<span
				class="rounded-tag border-[1.5px] px-2 py-0.5 text-ket font-bold {STATUS[status].kelas}"
			>
				{STATUS[status].teks}
			</span>{/if}
	</header>

	{#if !t || !tg || !status}
		<EmptyState
			ikon="tiket"
			judul="Tiket tidak ditemukan"
			teks="Nomor tiket ini tidak ada di toko ini. Cek lagi nomornya, atau cari dari daftar tiket."
		>
			{#snippet aksi()}<Button ukuran="sedang" href="/tiket">Daftar tiket</Button>{/snippet}
		</EmptyState>
	{:else}
		<div
			class="flex flex-col gap-[18px] lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
		>
			<div class="flex flex-col gap-[18px]">
				<TiketCard telat={status === 'telat'}>
					{#snippet atas()}
						<div class="flex gap-3 p-3.5">
							<Foto src={fotoTiket(t, d)} alt="" class="size-16 shrink-0 rounded-sm" sizes="64px" />
							<div class="flex min-w-0 flex-1 flex-col gap-0.5">
								<span class="text-sedang font-bold">{namaBarang(t, d)}</span>
								<span class="font-mono text-ket text-mu">{kodeBarang(t, d)}</span>
								<span class="text-label text-mu">{pel?.nama} · <span class="font-mono">{pel?.wa}</span></span>
								{#if asal}<a
										href="/permintaan/{asal.kode}"
										class="self-start rounded-xs border border-dotted border-tx-2 px-1.5 py-0.5 font-mono text-mikro font-semibold tracking-caps text-tx uppercase no-underline"
									>
										Dari aplikasi penyewa · {asal.kode}
									</a>{/if}
								{#if status === 'telat'}<span class="text-label font-bold text-late-ink">
										Lewat {durasi(toko.sekarang - Date.parse(t.janjiBalik))}
									</span>{/if}
							</div>
						</div>
					{/snippet}
					{#snippet bawah()}
						<dl class="m-0 grid grid-cols-2 gap-x-4 gap-y-2 px-3.5 py-3 text-label md:grid-cols-4">
							<div>
								<dt class="text-ket text-mu">Ambil</dt>
								<dd class="m-0 font-mono">{tanggal(t.ambil)} {jam(t.ambil)}</dd>
							</div>
							<div>
								<dt class="text-ket text-mu">Janji balik</dt>
								<dd class="m-0 font-mono">{tanggal(t.janjiBalik)} {jam(t.janjiBalik)}</dd>
							</div>
							<div>
								<dt class="text-ket text-mu">Lama sewa</dt>
								<dd class="m-0 font-mono">{hariSewa(t.ambil, t.janjiBalik)} hari</dd>
							</div>
							<div>
								<dt class="text-ket text-mu">Jaminan</dt>
								<dd class="m-0">
									{t.jaminan.jenis} · {t.jaminan.atasNama}<span
										class="block text-ket {t.jaminan.dikembalikanPada ? 'text-ok' : 'text-mu'}"
									>
										{t.jaminan.dikembalikanPada ? 'sudah dikembalikan' : 'masih ditahan'}
									</span>
								</dd>
							</div>
						</dl>
					{/snippet}
				</TiketCard>

				<div class="flex flex-wrap gap-2">
					{#if t.status === 'dipesan'}
						<Button href="/serahkan/{t.nomor}" class="flex-1 whitespace-nowrap">Serahkan barang</Button>
					{:else if t.status === 'di-luar'}
						<Button href="/terima/{t.nomor}" class="flex-1 whitespace-nowrap">Terima barang</Button>
					{/if}
					{#if pel}
						<Button
							varian="sekunder"
							class="flex-1 whitespace-nowrap"
							href={tautanWa(
								pel.wa,
								t.status === 'selesai' ? pesanNota(t, d, pel.nama) : pesanPengingat(t, d, pel.nama)
							)}
							target="_blank"
							rel="noopener"
						>
							<Ikon nama="wa" ukuran={18} />{t.status === 'selesai' ? 'Kirim nota' : 'Ingatkan lewat WA'}
						</Button>
					{/if}
				</div>

				<section aria-label="Komponen" class="flex flex-col gap-2">
					<h2 class="label-seksi m-0 font-normal">Kelengkapan</h2>
					<ul class="m-0 flex list-none flex-col p-0" use:stagger>
						{#each komponenTiket(t, d) as g (g.label)}
							{#each g.komponen as k (k.id)}
								{@const keluar = t.kondisiKeluar?.komponen.find((c) => c.komponenId === k.id)?.jumlahAda}
								{@const kembali = t.kondisiKembali?.komponen.find((c) => c.komponenId === k.id)?.jumlahAda}
								<li class="flex min-h-10 items-center gap-3 border-t border-ln text-kecil last:border-b">
									<span class="flex-1">
										{k.nama}{#if g.unit && unitTiket(t, d).length > 1}<span class="text-ket text-mu">
												{` · ${g.unit.kode}`}
											</span>{/if}
									</span>
									<span class="font-mono text-ket text-mu">×{k.jumlah}</span>
									{#if keluar !== undefined}<span class="font-mono text-ket text-mu" title="Saat keluar">
											keluar {keluar}/{k.jumlah}
										</span>{/if}
									{#if kembali !== undefined}<span
											class="font-mono text-ket {kembali < k.jumlah ? 'font-bold text-late-ink' : 'text-ok'}"
										>
											kembali {kembali}/{k.jumlah}
										</span>{/if}
								</li>
							{/each}
						{/each}
					</ul>
				</section>

				{#if t.kondisiKeluar?.foto.length || t.kondisiKembali?.foto.length}
					<section aria-label="Foto kondisi" class="grid grid-cols-2 gap-2">
						{#if t.kondisiKeluar}
							<figure class="m-0 flex flex-col gap-1">
								<Foto
									src={t.kondisiKeluar.foto[0]}
									alt="Foto kondisi saat keluar"
									class="aspect-[4/3] rounded-sm"
									sizes="50vw"
								/>
								<figcaption class="font-mono text-mikro text-mu">
									KELUAR {tanggal(t.kondisiKeluar.dicatatPada).toUpperCase()}
									{jam(t.kondisiKeluar.dicatatPada)}
								</figcaption>
							</figure>
						{/if}
						{#if t.kondisiKembali}
							<figure class="m-0 flex flex-col gap-1">
								<Foto
									src={t.kondisiKembali.foto[0]}
									alt="Foto kondisi saat kembali"
									class="aspect-[4/3] rounded-sm"
									sizes="50vw"
								/>
								<figcaption class="font-mono text-mikro text-mu">
									KEMBALI {tanggal(t.kondisiKembali.dicatatPada).toUpperCase()}
									{jam(t.kondisiKembali.dicatatPada)}
								</figcaption>
							</figure>
						{/if}
					</section>
				{/if}
			</div>

			<div class="flex flex-col gap-[18px] lg:sticky lg:top-6">
				<section aria-label="Tagihan" class="flex flex-col gap-2 pb-2">
					<div class="flex items-center justify-between">
						<h2 class="label-seksi m-0 font-normal">Nota</h2>
						{#if tg.status === 'lunas'}<Stempel warna="ok" putar={-6} ukuran={11}>
								Lunas
							</Stempel>{:else if tg.status === 'DP'}<Stempel putar={-6} ukuran={11}>DP</Stempel>{/if}
					</div>
					<Nota
						baris={t.tagihan}
						pembayaran={t.pembayaran}
						labelTotal={tg.sisa > 0 ? 'Sisa bayar' : 'Total'}
					/>
					{#if t.pembayaran.length}
						<ul class="m-0 mt-2 flex list-none flex-col gap-0.5 p-0 text-ket text-mu">
							{#each t.pembayaran as p, i (i)}<li>
									Bayar <span class="font-mono">{p.jumlah.toLocaleString('id-ID')}</span> lewat {p.metode} · {tanggal(
										p.pada
									)}
									{jam(p.pada)}
								</li>{/each}
						</ul>
					{/if}
				</section>

				{#if t.status === 'dipesan'}
					<Button varian="bahaya" ukuran="sedang" class="self-start" onclick={() => (konfirmasiBatal = true)}>
						Batalkan tiket
					</Button>
				{/if}
			</div>
		</div>
	{/if}
</div>

<Sheet bind:buka={konfirmasiBatal} judul="Batalkan tiket {t?.nomor}?">
	<p class="m-0 text-kecil text-tx-2">
		Unit akan kembali bisa disewa di tanggal itu. DP yang sudah masuk tetap tercatat di nota; kembalikan ke
		penyewa secara langsung kalau perlu.
	</p>
	{#snippet aksi()}
		<Button varian="sekunder" ukuran="sedang" onclick={() => (konfirmasiBatal = false)}>
			Jangan batalkan
		</Button>
		<Button varian="bahaya" ukuran="sedang" onclick={batalkan}>Ya, batalkan</Button>
	{/snippet}
</Sheet>

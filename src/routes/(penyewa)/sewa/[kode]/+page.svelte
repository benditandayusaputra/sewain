<script lang="ts">
	import { page } from '$app/state';
	import { hitungDendaTelat, hitungTagihan, isTelat, statusPermintaan, tarifTiket } from '$lib/domain/aturan';
	import { batalkanPermintaan } from '$lib/domain/permintaan';
	import type { Permintaan, Tiket } from '$lib/domain/types';
	import { ms } from '$lib/domain/waktu';
	import { GalatSimpan } from '$lib/data/repo';
	import { durasi, jam, rupiah, tanggal, tautanWa } from '$lib/format';
	import { berkasIcs } from '$lib/ics';
	import { penyewa, type TokoPenyewa } from '$lib/stores/penyewa.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { repo } from '$lib/stores/toko.svelte';
	import { acaraTiket, komponenTiket, namaBarang, statusBooking, statusSewa, type Nada } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';

	// M9: detail sewa (SW-...) atau booking (BK-...) milik penyewa yang sedang masuk. Milik orang lain
	// tidak pernah ditemukan, dan pesannya sama dengan kode yang memang tidak ada.
	const x = $derived(penyewa.cari(page.params.kode ?? ''));
	const sekarang = $derived(penyewa.sekarang);
	const NADA: Record<Nada, string> = {
		netral: 'border-ln-2 text-mu',
		aktif: 'border-tx text-tx',
		merah: 'border-late text-late-ink',
		ok: 'border-ok text-ok'
	};
	const waChat = (toko: TokoPenyewa, kode: string) =>
		tautanWa(toko.data.toko.wa, `Halo ${toko.data.toko.nama}, saya ${sesi.penyewa?.nama} soal ${kode}.`);
	const waktu = (t: string | number) => `${tanggal(t)} · ${jam(t)}`;

	// ---------- Tiket ----------
	function garisWaktu(t: Tiket, toko: TokoPenyewa) {
		const asal = t.permintaanId ? toko.permintaan.find((p) => p.id === t.permintaanId) : undefined;
		// Tiket yang dibuat langsung di toko tidak punya waktu "diterima", tapi jelas sudah tercatat.
		return [
			...(asal ? [{ label: 'Booking diajukan', pada: asal.dibuatPada, sudah: true }] : []),
			{ label: asal ? 'Diterima toko' : 'Dicatat toko', pada: asal?.ditanggapiPada, sudah: true },
			{ label: 'Barang diambil', pada: t.kondisiKeluar?.dicatatPada, sudah: !!t.kondisiKeluar },
			{ label: 'Barang kembali', pada: t.kembaliPada, sudah: !!t.kembaliPada }
		];
	}
	function tagihan(t: Tiket, toko: TokoPenyewa) {
		const d = toko.data;
		const telat = isTelat(t, sekarang, d.toko.toleransiMenit);
		const denda = telat
			? hitungDendaTelat(t.janjiBalik, sekarang, d.toko, tarifTiket(t, d.units, d.paket))
			: null;
		const baris = [
			...t.tagihan,
			...(denda?.jumlah
				? [{ jenis: 'telat' as const, label: 'Denda telat sampai sekarang', jumlah: denda.jumlah }]
				: [])
		];
		return { baris, ...hitungTagihan(baris, t.pembayaran) };
	}
	function unduhKalender(t: Tiket, toko: TokoPenyewa) {
		const isi = berkasIcs(acaraTiket(t, toko.data), Date.now());
		const url = URL.createObjectURL(new Blob([isi], { type: 'text/calendar;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = `sewain-${t.nomor}.ics`;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
		toast.tampil('Berkas kalender diunduh. Buka berkasnya supaya pengingat masuk ke kalender HP.', 'ok');
	}

	// ---------- Booking ----------
	let sheetBatal = $state(false);
	function batalkan(p: Permintaan) {
		let pesan: string | null = null;
		try {
			repo().ubahPermintaan(p.tokoId, (semua) => {
				const i = semua.findIndex((q) => q.id === p.id);
				if (i < 0) return void (pesan = 'Booking ini sudah tidak ada.');
				const h = batalkanPermintaan(semua[i], sekarang);
				if (h.ok) semua[i] = h.permintaan;
				else pesan = h.pesan;
			});
		} catch (e) {
			pesan = e instanceof GalatSimpan ? e.message : 'Pembatalan gagal disimpan.';
		}
		sheetBatal = false;
		penyewa.muatUlang();
		toast.tampil(
			pesan ?? `Booking ${p.kode} dibatalkan. Barangnya dilepas untuk penyewa lain.`,
			pesan ? 'galat' : 'ok'
		);
	}
</script>

<svelte:head>
	<title>{x ? (x.jenis === 'tiket' ? x.t.nomor : x.p.kode) : 'Tidak ditemukan'} · Sewaku · Sewain</title>
</svelte:head>

<div class="halaman mx-auto w-full max-w-[720px]">
	<a href="/sewa" class="flex items-center gap-1 self-start text-label font-semibold text-link no-underline">
		<Ikon nama="kiri" ukuran={16} tebal={2} />Sewaku
	</a>

	{#if !x}
		<h1 class="m-0 text-h1">Sewa tidak ditemukan</h1>
		<EmptyState
			judul="Kode ini tidak ada di sewamu"
			teks="Periksa kodenya, atau buka dari daftar di Sewaku. Sewa milik orang lain tidak bisa dibuka."
		>
			{#snippet aksi()}<Button ukuran="sedang" href="/sewa">Ke Sewaku</Button>{/snippet}
		</EmptyState>
	{:else if x.jenis === 'tiket'}
		{@const { t, toko } = x}
		{@const d = toko.data}
		{@const s = statusSewa(t, sekarang, d.toko.toleransiMenit)}
		{@const tg = tagihan(t, toko)}
		<div class="flex items-start justify-between gap-3">
			<div class="min-w-0">
				<p class="label-seksi m-0">{d.toko.nama} · <span class="font-mono">{t.nomor}</span></p>
				<h1 class="m-0 mt-1 text-h1">{namaBarang(t, d)}</h1>
			</div>
			<span
				class="mt-1 shrink-0 rounded-xs border-[1.5px] px-1.5 py-0.5 font-mono text-seksi font-semibold tracking-caps uppercase {NADA[
					s.nada
				]}"
			>
				{s.label}
			</span>
		</div>

		{#if s.nada === 'merah'}
			<p
				class="m-0 rounded-lg border border-late-line bg-late-soft px-4 py-3 text-kecil text-late-ink"
				role="status"
			>
				Lewat <strong class="font-mono">{durasi(sekarang - ms(t.janjiBalik))}</strong> dari janji balik. Denda
				naik
				{rupiah(d.toko.dendaPerJam)} setiap jam penuh, jadi kembalikan secepatnya.
			</p>
		{/if}

		<section aria-labelledby="judul-waktu" class="flex flex-col gap-2">
			<h2 id="judul-waktu" class="label-seksi m-0 font-normal">Perjalanan sewa</h2>
			<ol class="m-0 flex list-none flex-col gap-0 border-l-2 border-ln p-0 pl-5">
				{#each garisWaktu(t, toko) as g (g.label)}
					<li class="relative flex flex-wrap items-baseline gap-x-2 pb-3 last:pb-0">
						<span
							aria-hidden="true"
							class="absolute top-1 -left-[27px] size-3 rounded-full border-2 {g.sudah
								? 'border-ok bg-ok'
								: 'border-ln-2 bg-bg'}"
						></span>
						<span class="text-kecil font-semibold {g.sudah ? '' : 'text-mu'}">{g.label}</span>
						<span class="font-mono text-ket text-mu">
							{g.pada ? waktu(g.pada) : g.sudah ? 'tercatat' : 'belum'}
						</span>
					</li>
				{/each}
			</ol>
			<dl
				class="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 rounded-lg bg-sf-2 px-4 py-3 text-kecil"
			>
				<dt class="text-mu">Ambil</dt>
				<dd class="m-0 font-mono">{waktu(t.ambil)}</dd>
				<dt class="text-mu">Janji balik</dt>
				<dd class="m-0 font-mono">{waktu(t.janjiBalik)}</dd>
				<dt class="text-mu">Jaminan</dt>
				<dd class="m-0">
					{t.jaminan.jenis} a.n. {t.jaminan.atasNama}{#if t.jaminan.dikembalikanPada}<span class="text-ok">
							, sudah dikembalikan
						</span>{/if}
				</dd>
			</dl>
		</section>

		<section aria-labelledby="judul-komponen" class="flex flex-col gap-2">
			<h2 id="judul-komponen" class="label-seksi m-0 font-normal">
				{t.status === 'selesai' ? 'Komponen saat kembali' : 'Yang harus kembali'}
			</h2>
			{#each komponenTiket(t, d) as g (g.label)}
				<div class="rounded-lg border border-ln bg-sf">
					<p class="m-0 border-b border-ln px-4 py-2 font-mono text-ket text-mu">{g.label}</p>
					<ul class="m-0 flex list-none flex-col p-0">
						{#each g.komponen as k (k.id)}
							{@const ada = t.kondisiKembali?.komponen.find((c) => c.komponenId === k.id)?.jumlahAda}
							{@const kurang = ada !== undefined && ada < k.jumlah}
							<li
								class="flex items-center justify-between gap-3 px-4 py-2 text-kecil {kurang
									? 'text-late-ink'
									: ''}"
							>
								<span>{k.nama}</span>
								<span class="font-mono">{ada !== undefined ? `${ada}/${k.jumlah}` : `×${k.jumlah}`}</span>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</section>

		<section aria-labelledby="judul-tagihan" class="rounded-lg border border-ln bg-sf">
			<h2 id="judul-tagihan" class="label-seksi m-0 px-4 pt-3.5 font-normal">Tagihan</h2>
			<ul class="m-0 flex list-none flex-col gap-1.5 px-4 py-3 font-mono text-ket">
				{#each tg.baris as b, i (i)}
					<li
						class="flex justify-between gap-3 {b.jenis === 'telat' || b.jenis === 'ganti'
							? 'text-late-ink'
							: 'text-tx-2'}"
					>
						<span>{b.label}</span><span>{rupiah(b.jumlah)}</span>
					</li>
				{/each}
				{#if tg.dibayar}<li class="flex justify-between gap-3 text-tx-2">
						<span>Sudah dibayar</span><span>−{rupiah(tg.dibayar)}</span>
					</li>{/if}
			</ul>
			<div aria-hidden="true" class="sobekan" style="--lubang: var(--bg)"></div>
			<div class="flex items-baseline justify-between px-4 py-3">
				<span class="text-kecil text-mu">{tg.sisa > 0 ? 'Sisa dibayar di toko' : 'Lunas'}</span>
				<span class="font-mono text-besar font-semibold">{rupiah(Math.max(0, tg.sisa))}</span>
			</div>
		</section>

		<div class="flex flex-wrap gap-2">
			{#if t.status === 'dipesan' || t.status === 'di-luar'}
				<Button ukuran="sedang" onclick={() => unduhKalender(t, toko)}>
					<Ikon nama="jadwal" ukuran={16} />Tambah ke kalender
				</Button>
			{/if}
			<Button varian="sekunder" ukuran="sedang" href={waChat(toko, t.nomor)} target="_blank" rel="noopener">
				<Ikon nama="wa" ukuran={16} />Chat toko
			</Button>
		</div>
	{:else}
		{@const { p, toko } = x}
		{@const d = toko.data}
		{@const s = statusBooking(p, sekarang)}
		{@const st = statusPermintaan(p, sekarang)}
		{@const tiket = p.tiketId ? d.tiket.find((t) => t.id === p.tiketId) : undefined}
		<div class="flex items-start justify-between gap-3">
			<div class="min-w-0">
				<p class="label-seksi m-0">{d.toko.nama} · <span class="font-mono">{p.kode}</span></p>
				<h1 class="m-0 mt-1 text-h1">{namaBarang(p, d)}</h1>
			</div>
			<span
				class="mt-1 shrink-0 rounded-xs border-[1.5px] px-1.5 py-0.5 font-mono text-seksi font-semibold tracking-caps uppercase {NADA[
					s.nada
				]}"
			>
				{s.label}
			</span>
		</div>

		<p class="m-0 rounded-lg bg-sf-2 px-4 py-3 text-kecil text-tx-2" role="status">
			{#if st === 'menunggu'}
				Barangnya ditahan untukmu sampai {d.toko.nama} menjawab. Kalau sampai jam ambil belum dijawab, booking ini
				gugur sendiri.
			{:else if st === 'diterima'}
				Diterima. Datang ke toko sesuai jam ambil dan bawa {p.jaminan} untuk jaminan.
			{:else if st === 'ditolak'}
				Ditolak toko: <strong>{p.alasanTolak}</strong>. Coba tanggal atau barang lain.
			{:else if st === 'kedaluwarsa'}
				Toko belum menjawab sampai jam ambil, jadi booking ini gugur. Ajukan lagi dengan tanggal lain.
			{:else}
				Kamu membatalkan booking ini. Barangnya sudah dilepas untuk penyewa lain.
			{/if}
		</p>

		<dl
			class="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 rounded-lg border border-ln bg-sf px-4 py-3 text-kecil"
		>
			<dt class="text-mu">Ambil</dt>
			<dd class="m-0 font-mono">{waktu(p.ambil)}</dd>
			<dt class="text-mu">Janji balik</dt>
			<dd class="m-0 font-mono">{waktu(p.janjiBalik)}</dd>
			<dt class="text-mu">Jaminan</dt>
			<dd class="m-0">{p.jaminan}</dd>
			{#if p.catatan}<dt class="text-mu">Catatan</dt>
				<dd class="m-0">{p.catatan}</dd>{/if}
			<dt class="text-mu">Diajukan</dt>
			<dd class="m-0 font-mono">{waktu(p.dibuatPada)}</dd>
		</dl>

		<div class="flex flex-wrap gap-2">
			{#if tiket}
				<Button ukuran="sedang" href="/sewa/{tiket.nomor}">Lihat tiket {tiket.nomor}</Button>
			{:else if st === 'ditolak' || st === 'kedaluwarsa' || st === 'dibatalkan'}
				<Button ukuran="sedang" href="/sewa/toko/{d.toko.id}">Cari tanggal lain</Button>
			{/if}
			<Button varian="sekunder" ukuran="sedang" href={waChat(toko, p.kode)} target="_blank" rel="noopener">
				<Ikon nama="wa" ukuran={16} />Chat toko
			</Button>
			{#if st === 'menunggu'}
				<Button varian="bahaya" ukuran="sedang" onclick={() => (sheetBatal = true)}>Batalkan booking</Button>
			{/if}
		</div>

		<Sheet bind:buka={sheetBatal} judul="Batalkan {p.kode}?">
			<p class="m-0 text-kecil text-tx-2">
				{namaBarang(p, d)} akan dilepas untuk penyewa lain. Kamu bisa mengajukan booking baru kapan saja.
			</p>
			{#snippet aksi()}
				<Button varian="sekunder" ukuran="sedang" onclick={() => (sheetBatal = false)}>Tidak jadi</Button>
				<Button varian="bahaya" ukuran="sedang" onclick={() => batalkan(p)}>Ya, batalkan</Button>
			{/snippet}
		</Sheet>
	{/if}
</div>

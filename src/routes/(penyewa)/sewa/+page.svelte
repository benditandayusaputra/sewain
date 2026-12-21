<script lang="ts">
	import { tarifTiket } from '$lib/domain/aturan';
	import { pengingatTiket, type Pengingat } from '$lib/domain/pengingat';
	import type { Tiket } from '$lib/domain/types';
	import { durasi, jam, rupiah, tanggal, tanggalSingkat, tautanWa } from '$lib/format';
	import { penyewa, type TokoPenyewa } from '$lib/stores/penyewa.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { komponenTiket, namaBarang, fotoTiket, statusBooking, statusSewa, type Nada } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import TiketCard from '$lib/ui/TiketCard.svelte';

	// M9: beranda penyewa. Yang paling mendesak (telat, tinggal 2 jam) selalu di atas.
	const sekarang = $derived(penyewa.sekarang);
	const aktif = $derived(penyewa.sewa.filter((x) => x.t.status === 'dipesan' || x.t.status === 'di-luar'));
	const riwayat = $derived(penyewa.sewa.filter((x) => x.t.status === 'selesai').slice(0, 5));
	const booking = $derived(penyewa.booking.filter((x) => x.p.status !== 'diterima').slice(0, 5));

	const pengingat = $derived(
		aktif
			.map(({ t, toko }) => ({
				p: pengingatTiket(t, sekarang, toko.data.toko, tarifTiket(t, toko.data.units, toko.data.paket)),
				toko
			}))
			.filter((x): x is { p: Pengingat; toko: TokoPenyewa } => !!x.p)
			.sort((a, b) => Number(b.p.mendesak) - Number(a.p.mendesak) || a.p.tenggat - b.p.tenggat)
	);
	const telat = $derived(pengingat.filter((x) => x.p.jenis === 'telat').length);

	const kalimat = $derived.by(() => {
		if (telat)
			return {
				sorot: `${telat} sewa lewat jam balik.`,
				sisa: ' Kembalikan secepatnya supaya dendanya berhenti.'
			};
		if (pengingat.some((x) => x.p.jenis === 'balik-segera'))
			return { sorot: '', sisa: 'Ada barang yang harus kembali dalam 2 jam.' };
		if (aktif.length) return { sorot: '', sisa: `${aktif.length} sewa aktif, semua masih sesuai jadwal.` };
		return { sorot: '', sisa: 'Belum ada sewa aktif. Cari barang lalu ajukan booking.' };
	});

	const JUDUL: Record<Pengingat['jenis'], string> = {
		telat: 'Lewat jam balik',
		'balik-segera': 'Kembali paling lambat 2 jam lagi',
		'balik-dekat': 'Kembali besok',
		ambil: 'Siap diambil'
	};
	const NADA: Record<Nada, string> = {
		netral: 'border-ln-2 text-mu',
		aktif: 'border-tx text-tx',
		merah: 'border-late text-late-ink',
		ok: 'border-ok text-ok'
	};
	const isiRingkas = (t: Tiket, toko: TokoPenyewa) =>
		komponenTiket(t, toko.data)
			.flatMap((g) => g.komponen.map((k) => (k.jumlah > 1 ? `${k.nama} ×${k.jumlah}` : k.nama)))
			.join(', ');
	const waktuSewa = (t: Tiket) =>
		t.status === 'dipesan'
			? `Ambil ${tanggal(t.ambil)} · ${jam(t.ambil)}`
			: `Kembali ${tanggal(t.janjiBalik)} · ${jam(t.janjiBalik)}`;
</script>

<svelte:head><title>Sewaku · Sewain</title></svelte:head>

<div class="halaman">
	<div>
		<p class="label-seksi m-0">Sewaku · {sesi.penyewa?.nama}</p>
		<h1 class="m-0 mt-1 text-h1">
			{#if kalimat.sorot}<span class="text-late-ink">{kalimat.sorot}</span>{/if}{kalimat.sisa}
		</h1>
	</div>

	{#if pengingat.length}
		<section aria-labelledby="judul-pengingat" class="flex flex-col gap-3">
			<h2 id="judul-pengingat" class="sr-only">Pengingat</h2>
			{#each pengingat as { p, toko } (p.tiket.id)}
				{@const merah = p.jenis === 'telat'}
				<article
					class="flex flex-col gap-3 rounded-xl border-[1.5px] bg-sf p-4 sm:p-5 {merah
						? 'border-late'
						: p.mendesak
							? 'border-tx'
							: 'border-ln'}"
				>
					<div class="flex items-start justify-between gap-3">
						<div class="min-w-0">
							<p
								class="m-0 font-mono text-seksi font-semibold tracking-caps uppercase {merah
									? 'text-late-ink'
									: 'text-mu'}"
							>
								{JUDUL[p.jenis]}
							</p>
							<h3 class="m-0 mt-1 text-judul font-semibold">{namaBarang(p.tiket, toko.data)}</h3>
							<p class="m-0 text-kecil text-mu">
								{toko.data.toko.nama} · <span class="font-mono">{p.tiket.nomor}</span>
							</p>
						</div>
						<Foto
							src={fotoTiket(p.tiket, toko.data)}
							alt=""
							sizes="64px"
							class="size-16 shrink-0 rounded-md"
						/>
					</div>
					{#if merah && p.denda}
						<div
							class="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-late-soft px-3.5 py-2.5"
						>
							<span class="text-kecil text-late-ink">
								Telat <strong class="font-mono">{durasi(sekarang - p.tenggat)}</strong>, denda saat ini
							</span>
							<span class="font-mono text-besar font-semibold text-late-ink">{rupiah(p.denda.jumlah)}</span>
						</div>
						<p class="m-0 text-ket text-mu">
							Naik {rupiah(toko.data.toko.dendaPerJam)} setiap jam penuh. Lebih dari 12 jam dihitung 1 hari sewa.
						</p>
					{:else}
						<p class="m-0 font-mono text-kecil">
							{p.jenis === 'ambil' ? 'Ambil' : 'Janji balik'}
							{tanggal(p.tenggat)} · {jam(p.tenggat)}
							<span class="text-mu">
								({durasi(Math.abs(p.tenggat - sekarang))}
								{p.tenggat >= sekarang ? 'lagi' : 'lalu'})
							</span>
						</p>
					{/if}
					<p class="m-0 text-ket text-tx-2">
						{p.jenis === 'ambil'
							? `Bawa ${p.tiket.jaminan.jenis} untuk jaminan.`
							: `Cek sebelum berangkat: ${isiRingkas(p.tiket, toko)}.`}
					</p>
					<div class="flex flex-wrap gap-2">
						<Button ukuran="sedang" href="/sewa/{p.tiket.nomor}">Lihat sewa</Button>
						<Button
							varian="sekunder"
							ukuran="sedang"
							href={tautanWa(
								toko.data.toko.wa,
								`Halo ${toko.data.toko.nama}, saya ${sesi.penyewa?.nama} soal tiket ${p.tiket.nomor}.`
							)}
							target="_blank"
							rel="noopener"
						>
							<Ikon nama="wa" ukuran={16} />Chat toko
						</Button>
					</div>
				</article>
			{/each}
		</section>
	{/if}

	<section aria-labelledby="judul-aktif" class="flex flex-col gap-2">
		<h2 id="judul-aktif" class="label-seksi m-0 font-normal">Sewa aktif · {aktif.length}</h2>
		{#if aktif.length}
			<ul class="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
				{#each aktif as { t, toko } (t.id)}
					{@const s = statusSewa(t, sekarang, toko.data.toko.toleransiMenit)}
					<li>
						<TiketCard telat={s.nada === 'merah'} data-tiket={t.nomor}>
							{#snippet atas()}
								<div class="flex items-center gap-3 p-4">
									<Foto
										src={fotoTiket(t, toko.data)}
										alt=""
										sizes="56px"
										class="size-14 shrink-0 rounded-md"
									/>
									<div class="min-w-0 flex-1">
										<p class="m-0 truncate text-kecil font-semibold">{namaBarang(t, toko.data)}</p>
										<p class="m-0 truncate text-ket text-mu">{toko.data.toko.nama}</p>
										<p class="m-0 font-mono text-ket">{waktuSewa(t)}</p>
									</div>
									<span
										class="shrink-0 rounded-xs border-[1.5px] px-1.5 py-0.5 font-mono text-mikro font-semibold tracking-caps uppercase {NADA[
											s.nada
										]}"
									>
										{s.label}
									</span>
								</div>
							{/snippet}
							{#snippet bawah()}
								<div class="flex items-center justify-between gap-2 px-4 py-2.5">
									<span class="font-mono text-ket text-mu">{t.nomor}</span>
									<a
										href="/sewa/{t.nomor}"
										class="text-label font-semibold text-link no-underline hover:underline"
									>
										Lihat<span class="sr-only"> sewa {t.nomor}</span>
									</a>
								</div>
							{/snippet}
						</TiketCard>
					</li>
				{/each}
			</ul>
		{:else}
			<EmptyState
				ikon="cari"
				judul="Belum ada sewa aktif"
				teks="Pilih toko, pilih tanggal, lalu ajukan booking."
				ringkas
			>
				{#snippet aksi()}<Button ukuran="sedang" href="/sewa/cari">Cari barang</Button>{/snippet}
			</EmptyState>
		{/if}
	</section>

	{#if booking.length}
		<section aria-labelledby="judul-booking" class="flex flex-col gap-2">
			<h2 id="judul-booking" class="label-seksi m-0 font-normal">Booking</h2>
			<ul class="m-0 flex list-none flex-col gap-2 p-0">
				{#each booking as { p, toko } (p.id)}
					{@const s = statusBooking(p, sekarang)}
					<li class="flex items-center gap-3 rounded-lg border border-ln bg-sf px-4 py-3">
						<div class="min-w-0 flex-1">
							<p class="m-0 truncate text-kecil font-semibold">{namaBarang(p, toko.data)}</p>
							<p class="m-0 font-mono text-ket text-mu">
								{p.kode} · {tanggalSingkat(p.ambil)} sampai {tanggalSingkat(p.janjiBalik)}
							</p>
						</div>
						<span
							class="shrink-0 rounded-xs border-[1.5px] px-1.5 py-0.5 font-mono text-mikro font-semibold tracking-caps uppercase {NADA[
								s.nada
							]}"
						>
							{s.label}
						</span>
						<a href="/sewa/{p.kode}" class="text-label font-semibold text-link no-underline hover:underline">
							Lihat<span class="sr-only"> booking {p.kode}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if riwayat.length}
		<section aria-labelledby="judul-riwayat" class="flex flex-col gap-2">
			<h2 id="judul-riwayat" class="label-seksi m-0 font-normal">Riwayat</h2>
			<ul class="m-0 flex list-none flex-col gap-1.5 p-0">
				{#each riwayat as { t, toko } (t.id)}
					<li class="flex items-center gap-3 rounded-md px-1 py-1.5">
						<span class="font-mono text-ket text-mu">{t.nomor}</span>
						<span class="min-w-0 flex-1 truncate text-kecil">{namaBarang(t, toko.data)}</span>
						<span class="font-mono text-ket text-mu">{tanggalSingkat(t.kembaliPada ?? t.janjiBalik)}</span>
						<a href="/sewa/{t.nomor}" class="text-label font-semibold text-link no-underline hover:underline">
							Nota<span class="sr-only"> {t.nomor}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<p class="m-0 text-ket text-mu">
		Sewa di toko tercatat lewat nomor WA <span class="font-mono">{sesi.penyewa?.wa}</span>. Pakai nomor yang
		sama setiap kali menyewa.
	</p>
</div>

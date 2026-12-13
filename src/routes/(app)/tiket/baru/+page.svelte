<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		barisSewa,
		cekPaket,
		cekUnit,
		hariSewa,
		hitungTagihan,
		nomorTiketBerikut
	} from '$lib/domain/aturan';
	import type { JenisJaminan, MetodeBayar, Tiket } from '$lib/domain/types';
	import { hariKe, iso, menitDariJam, pada } from '$lib/domain/waktu';
	import { cekJam, cekRupiah, cekTelepon, keAngka, wajib, type Galat } from '$lib/form';
	import { angka, jam as fJam, rupiah, tanggal } from '$lib/format';
	import { normalLogin } from '$lib/stores/sesi.svelte';
	import { keranjang } from '$lib/stores/keranjang.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import { teksAlasan } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Field from '$lib/ui/Field.svelte';
	import { fokusGalatPertama } from '$lib/ui/fokusGalat';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import { barBaru } from '$lib/ui/kalender/KalenderRak.svelte';
	import KodeUnit from '$lib/ui/KodeUnit.svelte';
	import PilihanRadio from '$lib/ui/PilihanRadio.svelte';
	import RingkasanGalat from '$lib/ui/RingkasanGalat.svelte';

	const d = $derived(toko.data!);
	const hariIni = hariKe(toko.sekarang);
	const { dari, sampai } = keranjang.hari(hariIni);
	const item: Tiket['item'] = [
		...keranjang.unitIds.map((unitId) => ({ unitId })),
		...keranjang.paketIds.map((paketId) => ({ paketId }))
	];

	// Jam default: hari ini mulai dari jam sekarang (dibulatkan ke 15 menit berikutnya), selain itu 10.00.
	const jamDefault = () => {
		if (dari !== hariIni) return '10.00';
		const m =
			Math.ceil(
				(new Date(toko.sekarang).getUTCHours() * 60 + new Date(toko.sekarang).getUTCMinutes() + 7 * 60) / 15
			) * 15;
		const mm = m % (24 * 60);
		return `${String(Math.floor(mm / 60)).padStart(2, '0')}.${String(mm % 60).padStart(2, '0')}`;
	};

	// Penyewa
	let mode = $state<'cari' | 'baru'>('cari');
	let cari = $state('');
	let pelangganId = $state<string | null>(null);
	let namaBaru = $state('');
	let waBaru = $state('');
	// Jaminan
	let jaminan = $state<JenisJaminan | undefined>(undefined);
	let atasNama = $state('');
	// Waktu
	let jamAmbil = $state(jamDefault());
	let jamBalik = $state('17.00');
	// Bayar
	let dp = $state('');
	let metode = $state<MetodeBayar>('tunai');

	let galat = $state<Galat>({});
	let ringkasan = $state<Galat | null>(null);
	let proses = $state(false);

	const pelangganCocok = $derived.by(() => {
		const q = cari.trim().toLowerCase();
		if (!q) return [];
		return d.pelanggan
			.filter((p) => p.nama.toLowerCase().includes(q) || normalLogin(p.wa).includes(normalLogin(q)))
			.slice(0, 5);
	});
	const pelangganDipilih = $derived(d.pelanggan.find((p) => p.id === pelangganId));
	const namaPenyewa = $derived(mode === 'baru' ? namaBaru.trim() : (pelangganDipilih?.nama ?? ''));

	const waktu = $derived.by(() => {
		try {
			return { ambil: pada(dari, jamAmbil), balik: pada(sampai, jamBalik) };
		} catch {
			return null;
		}
	});
	const hari = $derived(waktu ? hariSewa(waktu.ambil, waktu.balik) : sampai - dari);
	const baris = $derived(barisSewa(item, hari, d.units, d.paket));
	const tagihan = $derived(hitungTagihan(baris, dp ? [{ jumlah: keAngka(dp) }] : []));

	const LABEL: Record<string, string> = {
		pelanggan: 'Penyewa',
		namaBaru: 'Nama penyewa',
		waBaru: 'Nomor WA penyewa',
		jaminan: 'Jaminan',
		atasNama: 'Atas nama',
		jamAmbil: 'Jam ambil',
		jamBalik: 'Janji balik',
		dp: 'DP',
		bentrok: 'Ketersediaan'
	};

	const dalamJamBuka = (j: string) => {
		const m = menitDariJam(j);
		return m >= menitDariJam(d.toko.jamBuka) && m <= menitDariJam(d.toko.jamTutup);
	};
	const cek: Record<string, () => string | null> = {
		pelanggan: () =>
			mode === 'cari' && !pelangganId ? 'Pilih penyewa dari hasil cari, atau tambah penyewa baru.' : null,
		namaBaru: () =>
			mode === 'baru' ? wajib(namaBaru, 'Isi nama penyewa seperti di kartu identitasnya.') : null,
		waBaru: () => {
			if (mode !== 'baru') return null;
			const g = cekTelepon(waBaru);
			if (g) return g;
			return d.pelanggan.some((p) => normalLogin(p.wa) === normalLogin(waBaru))
				? 'Nomor ini sudah tercatat. Cari namanya di daftar penyewa.'
				: null;
		},
		jaminan: () => (jaminan ? null : 'Pilih jaminan yang ditahan: KTP, KTM, SIM, atau lainnya.'),
		atasNama: () => wajib(atasNama || namaPenyewa, 'Isi nama di kartu jaminan.'),
		jamAmbil: () => {
			const g = cekJam(jamAmbil, 'Jam ambil');
			if (g) return g;
			if (!dalamJamBuka(jamAmbil))
				return `Toko buka ${d.toko.jamBuka} sampai ${d.toko.jamTutup}. Pilih jam di rentang itu.`;
			if (dari === hariIni && pada(dari, jamAmbil) < toko.sekarang - 30 * 60_000)
				return `Jam ambil sudah lewat. Paling cepat ${fJam(toko.sekarang)}.`;
			return null;
		},
		jamBalik: () => {
			const g = cekJam(jamBalik, 'Janji balik');
			if (g) return g;
			return dalamJamBuka(jamBalik)
				? null
				: `Janji balik harus sebelum toko tutup (${d.toko.jamTutup}) dan setelah buka (${d.toko.jamBuka}).`;
		},
		dp: () => {
			if (!dp) return null;
			return cekRupiah(dp, 'DP', { min: 0, maks: tagihan.total });
		},
		bentrok: () => {
			if (!waktu) return null;
			const r = { mulai: waktu.ambil, selesai: waktu.balik };
			const ctx = toko.konteks;
			for (const it of item) {
				const a = it.paketId
					? cekPaket(
							d.paket.find((p) => p.id === it.paketId)!,
							r,
							ctx
						)
					: cekUnit(
							d.units.find((u) => u.id === it.unitId)!,
							r,
							ctx
						);
				if (a) {
					const nama = it.paketId
						? d.paket.find((p) => p.id === it.paketId)?.nama
						: d.units.find((u) => u.id === it.unitId)?.nama;
					return `${nama} bentrok di jam itu (${teksAlasan(a, d, r.mulai).teks.toLowerCase()}). Ubah jam, atau kembali ke Barang untuk ganti unit.`;
				}
			}
			return null;
		}
	};
	const URUTAN = [
		'pelanggan',
		'namaBaru',
		'waBaru',
		'jaminan',
		'atasNama',
		'jamAmbil',
		'jamBalik',
		'dp',
		'bentrok'
	];
	const blur = (id: string) => () => (galat[id] = cek[id]());

	function simpan(e: SubmitEvent) {
		e.preventDefault();
		const g: Galat = {};
		for (const id of URUTAN) g[id] = cek[id]();
		galat = g;
		if (Object.values(g).some(Boolean)) {
			ringkasan = { ...galat };
			return fokusGalatPertama(g, URUTAN);
		}
		proses = true;
		const nomor = nomorTiketBerikut(d.tiket);
		const id = `t-${nomor.toLowerCase()}-${Date.now().toString(36)}`;
		let pid = pelangganId;
		const ok = toko.ubah((x) => {
			if (mode === 'baru') {
				pid = `c-${Date.now().toString(36)}`;
				x.pelanggan.push({ id: pid, nama: namaBaru.trim(), wa: waBaru.trim() });
			}
			x.tiket.push({
				id,
				nomor,
				pelangganId: pid!,
				item,
				ambil: iso(waktu!.ambil),
				janjiBalik: iso(waktu!.balik),
				status: 'dipesan',
				jaminan: { jenis: jaminan!, atasNama: (atasNama || namaPenyewa).trim() },
				tagihan: baris,
				pembayaran: keAngka(dp) > 0 ? [{ jumlah: keAngka(dp), pada: iso(toko.sekarang), metode }] : []
			});
		});
		proses = false;
		if (!ok) return;
		barBaru.add(id);
		keranjang.kosongkan();
		toast.tampil(`Tiket ${nomor} tersimpan untuk ${namaPenyewa}.`, 'ok');
		goto(`/tiket/${nomor}`, { replaceState: true });
	}

	const labelItem = (it: Tiket['item'][number]) =>
		it.paketId ? d.paket.find((p) => p.id === it.paketId) : d.units.find((u) => u.id === it.unitId);
</script>

<svelte:head><title>Buat tiket · Sewain</title></svelte:head>

<div class="halaman max-w-[720px]! lg:mx-0! lg:max-w-none!">
	<header class="flex items-center gap-2">
		<a
			href="/barang"
			aria-label="Kembali ke Barang"
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</a>
		<h1 class="m-0 flex-1 text-h2">Buat tiket</h1>
		<span class="font-mono text-ket text-mu">{nomorTiketBerikut(d.tiket)}</span>
	</header>

	{#if !item.length}
		<EmptyState
			ikon="barang"
			judul="Belum ada barang yang dipilih"
			teks="Pilih unit atau paket di katalog Barang dulu, lalu kembali ke sini."
		>
			{#snippet aksi()}<Button ukuran="sedang" href="/barang">Buka Barang</Button>{/snippet}
		</EmptyState>
	{:else}
		{#if ringkasan}<RingkasanGalat galat={ringkasan} label={LABEL} />{/if}

		<form
			novalidate
			onsubmit={simpan}
			class="flex flex-col gap-[18px] lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
		>
			<div class="flex flex-col gap-[18px]">
				<section aria-label="Barang" class="flex flex-col gap-2">
					<h2 class="label-seksi m-0 font-normal">
						Barang · {tanggal(pada(dari, '12.00'))} sampai {tanggal(pada(sampai, '12.00'))}
					</h2>
					<ul class="m-0 flex list-none flex-col gap-2 p-0">
						{#each item as it, i (i)}
							{@const x = labelItem(it)}
							<li class="flex items-center gap-3 rounded-md border border-ln bg-sf p-2.5">
								<Foto src={x?.foto[0]} alt="" class="size-12 shrink-0 rounded-sm" sizes="48px" />
								<span class="flex min-w-0 flex-1 flex-col">
									<span class="truncate text-kecil font-bold">{x?.nama}</span>
									<span class="font-mono text-ket text-mu">{angka(x?.tarifHarian ?? 0)}/hari</span>
								</span>
								{#if x}<KodeUnit kode={x.kode} />{/if}
							</li>
						{/each}
					</ul>
					<a
						href="/barang"
						class="self-start text-label font-semibold text-link no-underline hover:underline"
					>
						Ubah barang atau tanggal
					</a>
				</section>

				<fieldset class="m-0 flex flex-col gap-2.5 border-0 p-0" data-field="pelanggan">
					<legend class="label-seksi pb-2 font-normal">Penyewa</legend>
					<div class="flex gap-1.5" role="group" aria-label="Penyewa lama atau baru">
						<button
							type="button"
							aria-pressed={mode === 'cari'}
							onclick={() => (mode = 'cari')}
							class="h-9 rounded-tag px-3 text-label font-semibold {mode === 'cari'
								? 'bg-chip-on text-chip-on-tx'
								: 'border border-ln-2'}"
						>
							Sudah pernah sewa
						</button>
						<button
							type="button"
							aria-pressed={mode === 'baru'}
							onclick={() => ((mode = 'baru'), (pelangganId = null))}
							class="h-9 rounded-tag px-3 text-label font-semibold {mode === 'baru'
								? 'bg-chip-on text-chip-on-tx'
								: 'border border-ln-2'}"
						>
							Penyewa baru
						</button>
					</div>
					{#if mode === 'cari'}
						{#if pelangganDipilih}
							<div class="flex items-center gap-3 rounded-md border-[1.5px] border-pri-btn bg-sf px-3 py-2.5">
								<span class="flex flex-1 flex-col">
									<span class="text-kecil font-bold">{pelangganDipilih.nama}</span>
									<span class="font-mono text-ket text-mu">{pelangganDipilih.wa}</span>
									{#if pelangganDipilih.catatan}<span class="mt-0.5 text-ket font-semibold text-late-ink">
											{pelangganDipilih.catatan}
										</span>{/if}
								</span>
								<Button varian="teks" ukuran="kecil" onclick={() => ((pelangganId = null), (cari = ''))}>
									Ganti
								</Button>
							</div>
						{:else}
							<Field
								id="pelanggan"
								label="Cari nama atau nomor WA"
								bind:value={cari}
								error={galat.pelanggan}
								autocomplete="off"
								placeholder="contoh: Bayu atau 0878"
							/>
							{#if pelangganCocok.length}
								<ul class="m-0 flex list-none flex-col gap-1 p-0" aria-label="Hasil cari penyewa">
									{#each pelangganCocok as p (p.id)}
										<li>
											<button
												type="button"
												onclick={() => ((pelangganId = p.id), (atasNama = p.nama), (galat.pelanggan = null))}
												class="flex w-full items-center justify-between rounded-md border border-ln bg-sf px-3 py-2.5 text-left hover:bg-slot"
											>
												<span class="text-kecil font-semibold">{p.nama}</span><span
													class="font-mono text-ket text-mu"
												>
													{p.wa}
												</span>
											</button>
										</li>
									{/each}
								</ul>
							{:else if cari.trim()}
								<p class="m-0 text-label text-mu">
									Tidak ada yang cocok. <button
										type="button"
										class="font-semibold text-link hover:underline"
										onclick={() => ((mode = 'baru'), (namaBaru = cari))}
									>
										Tambah sebagai penyewa baru
									</button>
								</p>
							{/if}
						{/if}
					{:else}
						<div class="grid gap-2.5 md:grid-cols-2">
							<Field
								id="namaBaru"
								label="Nama penyewa"
								bind:value={namaBaru}
								error={galat.namaBaru}
								autocomplete="off"
								onblur={blur('namaBaru')}
							/>
							<Field
								id="waBaru"
								label="Nomor WA penyewa"
								type="tel"
								inputmode="tel"
								mono
								bind:value={waBaru}
								error={galat.waBaru}
								placeholder="0812 3456 7890"
								onblur={() => waBaru && blur('waBaru')()}
							/>
						</div>
					{/if}
				</fieldset>

				<div class="flex flex-col gap-2.5">
					<PilihanRadio
						nama="jaminan"
						legend="Jaminan yang ditahan"
						bind:value={jaminan}
						error={galat.jaminan}
						pilihan={[
							{ nilai: 'KTP', label: 'KTP' },
							{ nilai: 'KTM', label: 'KTM' },
							{ nilai: 'SIM', label: 'SIM' },
							{ nilai: 'lainnya', label: 'Lainnya' }
						]}
					/>
					<Field
						id="atasNama"
						label="Atas nama"
						bind:value={atasNama}
						error={galat.atasNama}
						placeholder={namaPenyewa || 'Nama di kartu'}
						bantuan="Kosongkan kalau sama dengan nama penyewa."
					/>
				</div>

				<div class="grid grid-cols-2 gap-3">
					<Field
						id="jamAmbil"
						label="Jam ambil · {tanggal(pada(dari, '12.00'))}"
						mono
						inputmode="numeric"
						bind:value={jamAmbil}
						error={galat.jamAmbil}
						onblur={blur('jamAmbil')}
					/>
					<Field
						id="jamBalik"
						label="Janji balik · {tanggal(pada(sampai, '12.00'))}"
						mono
						inputmode="numeric"
						bind:value={jamBalik}
						error={galat.jamBalik}
						onblur={blur('jamBalik')}
					/>
				</div>
			</div>

			<div class="flex flex-col gap-[18px] lg:sticky lg:top-6">
				<div class="flex flex-col gap-2.5">
					<Field
						id="dp"
						label="DP (boleh kosong)"
						mono
						inputmode="numeric"
						bind:value={dp}
						error={galat.dp}
						placeholder="0"
						onblur={blur('dp')}
					/>
					<PilihanRadio
						nama="metode"
						legend="Bayar lewat"
						bind:value={metode}
						pilihan={[
							{ nilai: 'tunai', label: 'Tunai' },
							{ nilai: 'transfer', label: 'Transfer' },
							{ nilai: 'qris', label: 'QRIS' }
						]}
					/>
				</div>

				<section
					aria-label="Ringkasan biaya"
					class="relative flex flex-col gap-1 border-t-[1.5px] border-dashed border-ln bg-sf px-3 pt-2.5 pb-3 font-mono text-ket"
				>
					{#each baris as b, i (i)}
						<div class="flex justify-between gap-2 text-mu">
							<span class="uppercase">{b.label}</span><span>{angka(b.jumlah)}</span>
						</div>
					{/each}
					{#if tagihan.dibayar}<div class="flex justify-between text-mu">
							<span>DP</span><span>−{angka(tagihan.dibayar)}</span>
						</div>{/if}
					<div class="mt-0.5 flex items-baseline justify-between border-t border-ln pt-1.5">
						<span class="font-sans text-kecil font-bold">
							{tagihan.dibayar ? 'Sisa saat ambil' : 'Total'}
						</span>
						<span class="text-besar font-semibold">{rupiah(Math.max(0, tagihan.sisa))}</span>
					</div>
				</section>

				{#if galat.bentrok}<p
						id="bentrok"
						role="alert"
						tabindex="-1"
						class="m-0 rounded-md bg-late-soft p-3 text-label font-semibold text-late-ink"
					>
						{galat.bentrok}
					</p>{/if}

				<Button type="submit" penuh disabled={proses}>Simpan tiket · {rupiah(tagihan.total)}</Button>
			</div>
		</form>
	{/if}
</div>

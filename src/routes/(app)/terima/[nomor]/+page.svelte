<script lang="ts">
	import { page } from '$app/state';
	import {
		barisDenda,
		hitungDendaTelat,
		hitungGantiKomponen,
		hitungTagihan,
		tarifTiket
	} from '$lib/domain/aturan';
	import type { BarisTagihan, Komponen, MetodeBayar } from '$lib/domain/types';
	import { iso } from '$lib/domain/waktu';
	import { FOTO_KEMBALI_CONTOH } from '$lib/data/seed';
	import { cekRupiah, keAngka, wajib } from '$lib/form';
	import { angka, durasi, jam, tautanWa, tglAngka } from '$lib/format';
	import { capJatuh, getar } from '$lib/motion';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import { fotoTiket, kodeBarang, komponenTiket, namaBarang, pesanNota, unitTiket } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import Centang from '$lib/ui/Centang.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import PilihanRadio from '$lib/ui/PilihanRadio.svelte';
	import Nota from '$lib/ui/tiket/Nota.svelte';
	import SlotFoto from '$lib/ui/tiket/SlotFoto.svelte';
	import { fadeMasuk } from '$lib/motion';

	const d = $derived(toko.data!);
	// Tiket dibekukan saat halaman dibuka, supaya layar akhir (nota LUNAS) tetap tampil setelah tersimpan.
	const awal = toko.tiket(page.params.nomor ?? '');
	const t = awal ? $state.snapshot(awal) : undefined;
	const sudahSelesai = !!t && t.status !== 'di-luar';
	const pel = t ? toko.pelanggan(t.pelangganId) : undefined;
	const grup = t ? komponenTiket(t, toko.data!) : [];
	const semuaKomponen: Komponen[] = grup.flatMap((g) => g.komponen);
	const kembali = toko.sekarang;

	type Cek = { status: 'belum' | 'ada' | 'kurang'; ada: number };
	let cek = $state<Record<string, Cek>>(
		Object.fromEntries(semuaKomponen.map((k) => [k.id, { status: 'belum', ada: k.jumlah }]))
	);
	let fotoKembali = $state<string | null>(t ? (FOTO_KEMBALI_CONTOH[t.nomor] ?? null) : null);
	let rusak = $state<'belum' | 'tidak' | 'ya'>('belum');
	let catatanRusak = $state('');
	let biayaRusak = $state('');
	let metode = $state<MetodeBayar>('tunai');
	let galat = $state<Record<string, string | null>>({});
	let selesai = $state(false);
	let cap = $state<HTMLElement>();
	let notaEl = $state<HTMLElement>();

	const telatInfo = $derived(
		t ? hitungDendaTelat(t.janjiBalik, kembali, d.toko, tarifTiket(t, d.units, d.paket)) : null
	);
	const cekKomponen = $derived(
		semuaKomponen.map((k) => ({
			komponenId: k.id,
			jumlahAda: cek[k.id].status === 'kurang' ? cek[k.id].ada : k.jumlah
		}))
	);
	const barisBaru = $derived.by((): BarisTagihan[] => {
		if (!t || !telatInfo) return [];
		const b: BarisTagihan[] = [];
		const denda = barisDenda(telatInfo, d.toko, tarifTiket(t, d.units, d.paket));
		if (denda) b.push(denda);
		b.push(...hitungGantiKomponen(semuaKomponen, cekKomponen));
		if (rusak === 'ya' && keAngka(biayaRusak) > 0)
			b.push({
				jenis: 'rusak',
				label: `Rusak: ${catatanRusak.trim() || 'kerusakan'}`,
				jumlah: keAngka(biayaRusak)
			});
		return b;
	});
	const semuaBaris = $derived(t ? [...t.tagihan, ...barisBaru] : []);
	const tg = $derived(hitungTagihan(semuaBaris, t?.pembayaran ?? []));
	const sewaLunas = $derived(
		!!t &&
			t.pembayaran.reduce((s, p) => s + p.jumlah, 0) >=
				t.tagihan.filter((b) => b.jenis === 'sewa').reduce((s, b) => s + b.jumlah, 0)
	);
	const jumlahAda = $derived(Object.values(cek).filter((c) => c.status === 'ada').length);
	const adaKurang = $derived(Object.values(cek).some((c) => c.status === 'kurang'));

	function tandai(k: Komponen, status: Cek['status']) {
		cek[k.id] = { status, ada: status === 'kurang' ? Math.max(0, k.jumlah - 1) : k.jumlah };
		galat.komponen = null;
		// A9: komponen kurang bergetar dan berubah merah.
		if (status === 'kurang') getar(document.querySelector(`[data-komponen="${k.id}"]`));
	}
	function ubahAda(k: Komponen, delta: number) {
		const n = Math.min(k.jumlah - 1, Math.max(0, cek[k.id].ada + delta));
		cek[k.id] = { status: 'kurang', ada: n };
	}

	async function kirim() {
		if (!t) return;
		const g: Record<string, string | null> = {
			komponen: Object.values(cek).some((c) => c.status === 'belum')
				? 'Cek semua komponen: centang yang ada, atau tekan "Kurang" untuk yang tidak kembali.'
				: null,
			rusak: rusak === 'belum' ? 'Bandingkan foto, lalu pilih "Sudah ada" atau "Catat rusak".' : null,
			catatanRusak:
				rusak === 'ya' ? wajib(catatanRusak, 'Tulis kerusakannya, misalnya "goresan di sisi kanan".') : null,
			biayaRusak: rusak === 'ya' ? cekRupiah(biayaRusak, 'Biaya kerusakan', { min: 1000 }) : null
		};
		galat = g;
		const salah = Object.entries(g).find(([, v]) => v);
		if (salah) {
			const el = document.querySelector<HTMLElement>(`[data-field="${salah[0]}"]`);
			getar(el);
			(el?.querySelector<HTMLElement>('input, button') ?? el)?.focus();
			return;
		}
		const sisa = Math.max(0, tg.sisa);
		const ok = toko.ubah((x) => {
			const tk = x.tiket.find((y) => y.id === t.id)!;
			tk.status = 'selesai';
			tk.kembaliPada = iso(kembali);
			tk.kondisiKembali = {
				foto: fotoKembali ? [fotoKembali] : [],
				...(rusak === 'ya' ? { catatan: catatanRusak.trim() } : {}),
				komponen: cekKomponen,
				dicatatPada: iso(kembali),
				olehAkunId: sesi.akun?.id ?? ''
			};
			tk.tagihan.push(...barisBaru);
			if (sisa > 0) tk.pembayaran.push({ jumlah: sisa, pada: iso(kembali), metode });
			tk.jaminan.dikembalikanPada = iso(kembali);
		});
		if (!ok) return;
		selesai = true;
		// A11: cap LUNAS jatuh, nota bergetar kecil, lalu toast jaminan.
		await capJatuh(cap, notaEl);
		toast.tampil(
			`${t.jaminan.jenis} ${t.jaminan.atasNama} sudah dikembalikan. ${unitTiket(t, d)
				.map((u) => u.kode)
				.join(', ')} kembali ke rak.`,
			'ok',
			6000
		);
	}

	const tiketAkhir = $derived(t ? toko.tiket(t.nomor) : undefined);
</script>

<svelte:head><title>Terima barang {page.params.nomor} · Sewain</title></svelte:head>

<div
	class="halaman max-w-[720px]! gap-3.5! px-4! lg:mx-0! lg:px-8! {t && pel && !sudahSelesai
		? 'lg:max-w-none!'
		: ''}"
>
	<header class="-mx-1 flex items-center gap-2">
		<a
			href="/hari-ini"
			aria-label="Kembali ke hari ini"
			class="flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</a>
		<h1 class="m-0 flex-1 text-h2">Terima barang</h1>
		<span class="pr-2 font-mono text-ket text-mu">{page.params.nomor}</span>
	</header>

	{#if !t || !pel}
		<EmptyState ikon="tiket" judul="Tiket tidak ditemukan" teks="Cek lagi nomor tiketnya di daftar tiket.">
			{#snippet aksi()}<Button ukuran="sedang" href="/tiket">Daftar tiket</Button>{/snippet}
		</EmptyState>
	{:else if sudahSelesai}
		<EmptyState
			ikon="tiket"
			judul={t.status === 'dipesan'
				? 'Barang ini belum diserahkan'
				: `Tiket ${t.nomor} sudah ${t.status === 'batal' ? 'dibatalkan' : 'selesai'}`}
			teks={t.status === 'dipesan'
				? 'Serahkan barangnya dulu sebelum menerima kembali.'
				: 'Barangnya sudah kembali ke rak. Lihat nota di detail tiket.'}
		>
			{#snippet aksi()}<Button
					ukuran="sedang"
					href={t.status === 'dipesan' ? `/serahkan/${t.nomor}` : `/tiket/${t.nomor}`}
				>
					{t.status === 'dipesan' ? 'Serahkan' : 'Lihat tiket'}
				</Button>{/snippet}
		</EmptyState>
	{:else}
		<div
			class="contents lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
		>
			<div class="contents lg:flex lg:flex-col lg:gap-3.5">
				<div class="flex items-center gap-3 border-b-[1.5px] border-dashed border-ln pb-3">
					<Foto src={fotoTiket(t, d)} alt="" class="size-14 shrink-0 rounded-sm" sizes="56px" />
					<div class="flex min-w-0 flex-1 flex-col gap-0.5">
						<span class="text-sedang font-bold">{namaBarang(t, d)} · {pel.nama}</span>
						<span class="text-label text-mu">
							Janji balik <span class="font-mono">{jam(t.janjiBalik)}</span>, datang
							<span class="font-mono">{jam(kembali)}</span>
						</span>
						{#if telatInfo && telatInfo.telatMenit > d.toko.toleransiMenit}
							<span class="text-label font-bold text-late-ink">
								Lewat {durasi(kembali - Date.parse(t.janjiBalik))}
							</span>
						{:else}
							<span class="text-label font-semibold text-ok">Tepat waktu</span>
						{/if}
					</div>
				</div>

				<section aria-labelledby="judul-foto" class="flex flex-col gap-2">
					<h2 id="judul-foto" class="sr-only">Foto kondisi keluar dan kembali</h2>
					<div class="grid grid-cols-2 gap-2">
						<SlotFoto
							id="foto-keluar"
							src={t.kondisiKeluar?.foto[0] ?? null}
							label="Foto kondisi saat keluar"
							keterangan="KELUAR {t.kondisiKeluar
								? `${tglAngka(t.kondisiKeluar.dicatatPada)} ${jam(t.kondisiKeluar.dicatatPada)}`
								: ''}"
							tinggi={128}
						/>
						<SlotFoto
							id="foto-kembali"
							bind:src={fotoKembali}
							label="Foto kondisi saat kembali"
							keterangan="KEMBALI {tglAngka(kembali)} {jam(kembali)}"
							aksen
							bisaUnggah={!selesai}
							contoh={toko.demo ? (FOTO_KEMBALI_CONTOH[t.nomor] ?? fotoTiket(t, d)) : null}
							tinggi={128}
						/>
					</div>
					{#if t.kondisiKeluar?.catatan}<p class="m-0 text-ket text-mu">
							Catatan keluar: {t.kondisiKeluar.catatan}
						</p>{/if}
					<div class="flex flex-wrap items-center gap-2" data-field="rusak">
						<span class="flex-1 text-label font-semibold" id="tanya-rusak">
							Ada goresan atau kerusakan baru?
						</span>
						<div role="group" aria-labelledby="tanya-rusak" class="flex gap-2">
							<button
								type="button"
								disabled={selesai}
								aria-pressed={rusak === 'tidak'}
								onclick={() => ((rusak = 'tidak'), (galat.rusak = null))}
								class="h-9 rounded-sm border px-2.5 text-ket font-semibold {rusak === 'tidak'
									? 'border-chip-on bg-chip-on text-chip-on-tx'
									: 'border-ln'}"
							>
								Sudah ada
							</button>
							<button
								type="button"
								disabled={selesai}
								aria-pressed={rusak === 'ya'}
								onclick={() => ((rusak = 'ya'), (galat.rusak = null))}
								class="h-9 rounded-sm border px-2.5 text-ket font-bold {rusak === 'ya'
									? 'border-chip-on bg-chip-on text-chip-on-tx'
									: 'border-tx'}"
							>
								Catat rusak
							</button>
						</div>
						{#if galat.rusak}<span class="w-full text-ket font-semibold text-err-ink" role="alert">
								{galat.rusak}
							</span>{/if}
					</div>
					{#if rusak === 'ya' && !selesai}
						<div class="grid gap-2.5 md:grid-cols-[1fr_160px]" use:fadeMasuk>
							<Field
								id="catatanRusak"
								label="Kerusakan"
								tinggi={46}
								bind:value={catatanRusak}
								error={galat.catatanRusak}
								placeholder="Goresan baru di sisi kanan bodi"
							/>
							<Field
								id="biayaRusak"
								label="Biaya (Rp)"
								tinggi={46}
								mono
								inputmode="numeric"
								bind:value={biayaRusak}
								error={galat.biayaRusak}
								placeholder="50000"
							/>
						</div>
					{/if}
				</section>

				<section aria-labelledby="judul-lengkap" class="flex flex-col" data-field="komponen">
					<div
						class="flex items-center justify-between gap-2 pb-1 font-mono text-seksi tracking-caps text-mu"
					>
						<h2 id="judul-lengkap" class="m-0 font-normal">KELENGKAPAN</h2>
						<span class="flex items-center gap-2">
							{#if !selesai && Object.values(cek).some((c) => c.status === 'belum')}
								<button
									type="button"
									class="h-8 rounded-sm px-2 font-sans text-ket font-semibold tracking-normal text-link hover:underline"
									onclick={() =>
										semuaKomponen.forEach((k) => cek[k.id].status === 'belum' && tandai(k, 'ada'))}
								>
									Sisanya ada
								</button>
							{/if}
							<span class={adaKurang ? 'text-late-ink' : ''} aria-live="polite">
								{jumlahAda}/{semuaKomponen.length}
							</span>
						</span>
					</div>
					{#if galat.komponen}<p class="m-0 pb-1.5 text-ket font-semibold text-err-ink" role="alert">
							{galat.komponen}
						</p>{/if}
					{#each grup as g (g.label)}
						{#if grup.length > 1}<div class="pt-2 pb-1 text-ket font-semibold text-mu">{g.label}</div>{/if}
						<ul class="m-0 list-none p-0">
							{#each g.komponen as k (k.id)}
								{@const c = cek[k.id]}
								<li
									data-komponen={k.id}
									class="flex min-h-11 items-center gap-3 border-t border-ln py-1 text-kecil last:border-b {c.status ===
									'kurang'
										? 'text-late-ink'
										: ''}"
								>
									<label class="flex flex-1 items-center gap-3">
										<Centang
											checked={c.status === 'ada'}
											disabled={selesai}
											onchange={(e) =>
												tandai(k, (e.currentTarget as HTMLInputElement).checked ? 'ada' : 'belum')}
										/>
										<span
											class="flex flex-1 flex-col leading-tight {c.status === 'kurang'
												? 'font-semibold'
												: ''}"
										>
											{k.nama}{k.jumlah > 1 && c.status !== 'kurang' ? ` ×${k.jumlah}` : ''}
											{#if c.status === 'kurang'}<span class="text-ket font-medium">
													{c.ada === 0 ? 'Tidak kembali' : `${k.jumlah - c.ada} tidak ada di tas`}, ganti {angka(
														k.hargaGanti
													)}/buah
												</span>{/if}
										</span>
									</label>
									{#if c.status === 'kurang'}
										{#if k.jumlah > 1 && !selesai}
											<span class="flex items-center gap-1">
												<button
													type="button"
													aria-label="Kurangi {k.nama} yang ada"
													disabled={c.ada <= 0}
													onclick={() => ubahAda(k, -1)}
													class="flex size-8 items-center justify-center rounded-sm border border-late-line"
												>
													<Ikon nama="kurang" ukuran={14} />
												</button>
												<span
													class="rounded-xs border border-late-line px-1.5 py-0.5 font-mono text-label"
													aria-label="{c.ada} dari {k.jumlah} ada"
												>
													{c.ada}/{k.jumlah}
												</span>
												<button
													type="button"
													aria-label="Tambah {k.nama} yang ada"
													disabled={c.ada >= k.jumlah - 1}
													onclick={() => ubahAda(k, 1)}
													class="flex size-8 items-center justify-center rounded-sm border border-late-line"
												>
													<Ikon nama="tambah" ukuran={14} />
												</button>
											</span>
										{:else}
											<span class="rounded-xs border border-late-line px-1.5 py-0.5 font-mono text-label">
												{c.ada}/{k.jumlah}
											</span>
										{/if}
										{#if !selesai}<button
												type="button"
												class="h-8 rounded-sm px-1.5 text-ket font-semibold text-link hover:underline"
												onclick={() => tandai(k, 'belum')}
											>
												Batal<span class="sr-only"> tandai kurang {k.nama}</span>
											</button>{/if}
									{:else if !selesai}
										<button
											type="button"
											class="h-8 rounded-sm border border-ln px-2 text-ket font-semibold text-tx hover:bg-slot"
											onclick={() => tandai(k, 'kurang')}
										>
											Kurang<span class="sr-only"> {k.nama}</span>
										</button>
									{/if}
								</li>
							{/each}
						</ul>
					{/each}
				</section>
			</div>

			<div class="contents lg:sticky lg:top-6 lg:flex lg:flex-col lg:gap-3.5">
				<Nota
					bind:el={notaEl}
					bind:cap
					baris={semuaBaris}
					pembayaran={t.pembayaran}
					{sewaLunas}
					labelTotal="Tambah bayar"
					tampilCap={selesai}
				/>

				{#if !selesai && tg.sisa > 0}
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
				{/if}

				<div
					class="sticky bottom-0 z-10 -mx-4 flex flex-col gap-1.5 bg-bg px-4 pt-2.5 pb-3.5 lg:static lg:mx-0 lg:px-0"
				>
					<div class="flex gap-2">
						<a
							href={tautanWa(
								pel.wa,
								pesanNota(tiketAkhir && selesai ? tiketAkhir : { ...t, tagihan: semuaBaris }, d, pel.nama)
							)}
							target="_blank"
							rel="noopener"
							class="flex h-[52px] items-center gap-1.5 rounded-md border border-ln px-3.5 text-kecil font-semibold text-tx no-underline hover:bg-slot"
						>
							<Ikon nama="wa" ukuran={18} />Kirim nota
						</a>
						{#if selesai}
							<Button href="/hari-ini" class="flex-1">Kembali ke hari ini</Button>
						{:else}
							<Button class="flex-1 text-isi!" onclick={kirim}>
								{tg.sisa > 0 ? `Selesai, tagih ${angka(tg.sisa)}` : 'Selesai, sudah lunas'}
							</Button>
						{/if}
					</div>
					<p class="m-0 text-center text-ket text-mu" aria-live="polite">
						{selesai
							? `${t.jaminan.jenis} ${t.jaminan.atasNama} sudah dikembalikan.`
							: `${t.jaminan.jenis} ${t.jaminan.atasNama} dikembalikan setelah lunas`}
					</p>
				</div>
			</div>
		</div>
		<p class="sr-only">{kodeBarang(t, d)}</p>
	{/if}
</div>

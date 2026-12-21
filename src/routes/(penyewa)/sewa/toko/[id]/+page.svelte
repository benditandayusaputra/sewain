<script lang="ts">
	import { page } from '$app/state';
	import { cekPaket, cekUnit, hariSewa, tarifTiket, type Konteks } from '$lib/domain/aturan';
	import type { Paket, Unit } from '$lib/domain/types';
	import { awalHari, hariKe } from '$lib/domain/waktu';
	import { ribu } from '$lib/format';
	import { flipSaat } from '$lib/motion';
	import { keranjang } from '$lib/stores/keranjang.svelte';
	import { penyewa } from '$lib/stores/penyewa.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { RAK_PENDEK, teksAlasanPenyewa } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import BarTotal from '$lib/ui/katalog/BarTotal.svelte';
	import KartuKatalog from '$lib/ui/katalog/KartuKatalog.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';

	// M9: katalog toko untuk penyewa. Ketersediaan memakai aturan yang sama dengan toko (termasuk booking
	// lain yang masih menunggu), tetapi alasannya tidak pernah menyebut penyewa lain.
	const toko = $derived(penyewa.tokoDari(page.params.id ?? ''));
	const d = $derived(toko?.data);
	const sekarang = $derived(penyewa.sekarang);
	const hariIni = $derived(hariKe(sekarang));
	const rentangHari = $derived(keranjang.hari(hariIni));
	const rentang = $derived(keranjang.rentang(hariIni, sekarang));
	const jumlahHari = $derived(hariSewa(awalHari(rentangHari.dari), awalHari(rentangHari.sampai)));

	// Pilihan dari toko lain tidak dibawa ke toko ini.
	$effect(() => {
		if (!d) return;
		const asing =
			keranjang.unitIds.some((id) => !d.units.some((u) => u.id === id)) ||
			keranjang.paketIds.some((id) => !d.paket.some((p) => p.id === id));
		if (asing) keranjang.kosongkan();
	});

	let rak = $state('semua');
	type Entri =
		| { jenis: 'unit'; x: Unit; alasan: ReturnType<typeof cekUnit> }
		| { jenis: 'paket'; x: Paket; alasan: ReturnType<typeof cekPaket> };
	const entri = $derived.by((): Entri[] => {
		if (!toko || !d) return [];
		const ctx: Konteks = {
			units: d.units,
			paket: d.paket,
			tiket: d.tiket,
			servis: d.servis,
			permintaan: toko.permintaan,
			sekarang,
			toleransiMenit: d.toko.toleransiMenit
		};
		const k = keranjang.keranjang;
		return [
			...d.units
				.filter((u) => u.status !== 'nonaktif')
				.map((u): Entri => ({ jenis: 'unit', x: u, alasan: cekUnit(u, rentang, ctx, { keranjang: k }) })),
			...d.paket.map((p): Entri => ({
				jenis: 'paket',
				x: p,
				alasan: cekPaket(p, rentang, ctx, { keranjang: k })
			}))
		];
	});
	const rakDari = (e: Entri) => (e.jenis === 'paket' ? 'paket' : e.x.rak);
	const diGrid = (e: Entri) =>
		!e.alasan || e.alasan.jenis === 'dipilih-terpisah' || e.alasan.jenis === 'di-paket';
	const cocok = (e: Entri) => rak === 'semua' || rakDari(e) === rak;
	const bisa = $derived(entri.filter((e) => cocok(e) && diGrid(e)));
	const tidak = $derived(entri.filter((e) => cocok(e) && !diGrid(e)));
	const chip = $derived(['semua', ...new Set(entri.map(rakDari))]);
	const terpilih = (e: Entri) =>
		(e.jenis === 'unit' ? keranjang.unitIds : keranjang.paketIds).includes(e.x.id);
	const total = $derived(
		d
			? tarifTiket(
					{
						item: [
							...keranjang.unitIds.map((unitId) => ({ unitId })),
							...keranjang.paketIds.map((paketId) => ({ paketId }))
						]
					},
					d.units,
					d.paket
				) * jumlahHari
			: 0
	);

	// ---------- Tanggal ----------
	let sheet = $state(false);
	const keIso = (h: number) => new Date(awalHari(h) + 12 * 3_600_000).toISOString().slice(0, 10);
	const dariIso = (s: string) => hariKe(Date.parse(`${s}T12:00:00+07:00`));
	let inDari = $state('');
	let inSampai = $state('');
	let galatTgl = $state<string | null>(null);
	function bukaTanggal() {
		inDari = keIso(rentangHari.dari);
		inSampai = keIso(rentangHari.sampai);
		galatTgl = null;
		sheet = true;
	}
	async function simpanTanggal(e: SubmitEvent) {
		e.preventDefault();
		if (!inDari || !inSampai) return void (galatTgl = 'Isi tanggal ambil dan tanggal balik.');
		const a = dariIso(inDari);
		const b = dariIso(inSampai);
		if (a < hariIni) return void (galatTgl = 'Tanggal ambil paling cepat hari ini.');
		if (b <= a) return void (galatTgl = 'Tanggal balik harus setelah tanggal ambil, minimal 1 hari.');
		sheet = false;
		await flipSaat('[data-flip-id^="kat-"]', () => keranjang.aturTanggal(a, b));
		const gugur = entri.filter((x) => terpilih(x) && x.alasan && !diGrid(x));
		if (gugur.length) {
			keranjang.buang(
				gugur.filter((x) => x.jenis === 'unit').map((x) => x.x.id),
				gugur.filter((x) => x.jenis === 'paket').map((x) => x.x.id)
			);
			toast.tampil(
				`${gugur.map((x) => x.x.nama).join(', ')} tidak bisa di tanggal itu, jadi dilepas dari pilihan.`
			);
		}
	}
	const fmt = (h: number, o: Intl.DateTimeFormatOptions) =>
		new Date(awalHari(h) + 43_200_000).toLocaleDateString('id-ID', { ...o, timeZone: 'Asia/Jakarta' });
	const labelTgl = $derived({
		pendek: `${fmt(rentangHari.dari, { day: 'numeric' })} → ${fmt(rentangHari.sampai, { day: 'numeric' })} ${fmt(rentangHari.sampai, { month: 'short' }).replace('.', '').toUpperCase()}`,
		panjang: `${fmt(rentangHari.dari, { weekday: 'long', day: 'numeric' })} sampai ${fmt(rentangHari.sampai, { weekday: 'long', day: 'numeric', month: 'long' })}`
	});
</script>

<svelte:head>
	<title>{d ? `${d.toko.nama} · Cari barang` : 'Toko tidak ditemukan'} · Sewain</title>
</svelte:head>

{#if !d}
	<div class="halaman">
		<h1 class="m-0 text-h1">Toko tidak ditemukan</h1>
		<EmptyState judul="Toko ini tidak ada di browser ini" teks="Pilih toko lain dari daftar.">
			{#snippet aksi()}<Button ukuran="sedang" href="/sewa/cari">Daftar toko</Button>{/snippet}
		</EmptyState>
	</div>
{:else}
	<div class="halaman gap-3! pb-[90px] lg:pb-0">
		<a
			href="/sewa/cari"
			class="flex items-center gap-1 self-start text-label font-semibold text-link no-underline"
		>
			<Ikon nama="kiri" ukuran={16} tebal={2} />Daftar toko
		</a>
		<header class="flex flex-wrap items-end gap-3">
			<div class="min-w-0 flex-1">
				<h1 class="m-0 text-h1">{d.toko.nama}</h1>
				<p class="m-0 text-kecil text-mu">
					Buka <span class="font-mono">{d.toko.jamBuka}-{d.toko.jamTutup}</span> · denda telat
					<span class="font-mono">{ribu(d.toko.dendaPerJam)}/jam</span>
				</p>
			</div>
			<button
				type="button"
				onclick={bukaTanggal}
				aria-label="Ubah tanggal sewa, sekarang {labelTgl.panjang}"
				class="flex h-10 items-center gap-1.5 rounded-md border border-dashed border-ln bg-sf px-2.5 text-tx"
			>
				<span class="text-mu"><Ikon nama="jadwal" ukuran={16} /></span>
				<span class="font-mono text-ket whitespace-nowrap">{labelTgl.pendek}</span>
				<span class="text-mu"><Ikon nama="bawah" ukuran={14} tebal={2} /></span>
			</button>
		</header>

		<div role="group" aria-label="Rak" class="-mr-5 flex [scrollbar-width:none] gap-1.5 overflow-x-auto pr-5">
			{#each chip as c (c)}
				<Chip titik aktif={rak === c} onclick={() => (rak = c)} class="h-[34px]!">
					{c === 'semua' ? 'Semua' : (RAK_PENDEK[c] ?? c)}
				</Chip>
			{/each}
		</div>

		<section aria-labelledby="judul-bisa" class="flex flex-col gap-2">
			<h2 id="judul-bisa" class="label-seksi m-0 font-normal">Bisa disewa · ketuk untuk pilih</h2>
			<div class="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">
				{#each bisa as e (e.x.id)}
					<KartuKatalog
						id={e.x.id}
						nama={e.x.nama}
						kode={e.jenis === 'unit' ? e.x.kode : undefined}
						sub={e.jenis === 'paket'
							? e.x.unitIds
									.map((id) => (d.units.find((u) => u.id === id)?.namaPendek ?? '').split(' ')[0])
									.join(', ')
							: undefined}
						tarif="{ribu(e.x.tarifHarian)}/hr"
						foto={e.x.foto}
						terpilih={terpilih(e)}
						nonaktif={terpilih(e) || !e.alasan ? null : teksAlasanPenyewa(e.alasan)}
						onpilih={() => keranjang.togel(e.jenis, e.x.id)}
					/>
				{:else}
					<div class="col-span-full">
						<EmptyState
							judul="Tidak ada yang bisa disewa di tanggal itu"
							teks="Coba geser tanggal atau pilih rak lain."
						>
							{#snippet aksi()}<Button ukuran="sedang" varian="sekunder" onclick={bukaTanggal}>
									Ubah tanggal
								</Button>{/snippet}
						</EmptyState>
					</div>
				{/each}
			</div>
		</section>

		{#if tidak.length}
			<section aria-labelledby="judul-tidak" class="flex flex-col gap-2">
				<h2 id="judul-tidak" class="label-seksi m-0 font-normal">
					Tidak bisa di tanggal itu · {tidak.length}
				</h2>
				<ul class="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-5">
					{#each tidak as e (e.x.id)}
						<li data-flip-id="kat-{e.x.id}" class="flex flex-col gap-1">
							<Foto src={e.x.foto[0]} alt="" redup class="h-[72px] w-full rounded-sm" sizes="160px" />
							<span class="truncate text-ket font-semibold">{e.x.nama}</span>
							<span class="text-seksi text-mu">{teksAlasanPenyewa(e.alasan!)}</span>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if keranjang.jumlah}
			<BarTotal
				jumlah={keranjang.jumlah}
				hari={jumlahHari}
				{total}
				href="/sewa/toko/{d.toko.id}/booking"
				aksi="Ajukan booking"
			/>
		{/if}
	</div>

	<Sheet bind:buka={sheet} judul="Tanggal sewa">
		<form id="form-tanggal" novalidate onsubmit={simpanTanggal} class="flex flex-col gap-3">
			<div class="grid grid-cols-2 gap-3">
				<label class="flex flex-col gap-1.5 text-label font-semibold">
					Ambil
					<input
						type="date"
						bind:value={inDari}
						min={keIso(hariIni)}
						class="h-12 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 font-mono text-kecil text-tx"
						aria-describedby={galatTgl ? 'tgl-err' : undefined}
					/>
				</label>
				<label class="flex flex-col gap-1.5 text-label font-semibold">
					Balik
					<input
						type="date"
						bind:value={inSampai}
						min={keIso(hariIni + 1)}
						class="h-12 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 font-mono text-kecil text-tx"
						aria-describedby={galatTgl ? 'tgl-err' : undefined}
					/>
				</label>
			</div>
			<p class="m-0 text-ket text-mu">Jam ambil dan jam balik diisi di langkah berikutnya.</p>
			{#if galatTgl}<p id="tgl-err" role="alert" class="m-0 text-ket font-semibold text-err-ink">
					{galatTgl}
				</p>{/if}
		</form>
		{#snippet aksi()}
			<Button varian="sekunder" ukuran="sedang" onclick={() => (sheet = false)}>Batal</Button>
			<Button ukuran="sedang" type="submit" form="form-tanggal">Pakai tanggal ini</Button>
		{/snippet}
	</Sheet>
{/if}

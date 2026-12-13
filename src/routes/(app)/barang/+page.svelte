<script lang="ts">
	import { cekPaket, cekUnit, hariSewa, tarifTiket } from '$lib/domain/aturan';
	import type { Paket, Unit } from '$lib/domain/types';
	import { awalHari, hariKe, ms } from '$lib/domain/waktu';
	import { jam, ribu, tanggal } from '$lib/format';
	import { fadeMasuk, flipSaat } from '$lib/motion';
	import { RAK_PENDEK, teksAlasan } from '$lib/tampil';
	import { keranjang } from '$lib/stores/keranjang.svelte';
	import { muat } from '$lib/stores/muat.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import BarTotal from '$lib/ui/katalog/BarTotal.svelte';
	import KartuKatalog from '$lib/ui/katalog/KartuKatalog.svelte';
	import RuangPamer, { type EntriPamer } from '$lib/ui/katalog/RuangPamer.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';
	import { radioGrup } from '$lib/ui/radioGrup';
	import SkeletonKatalog from '$lib/ui/skeleton/SkeletonKatalog.svelte';

	const d = $derived(toko.data!);
	const hariIni = $derived(hariKe(toko.sekarang));
	const rentangHari = $derived(keranjang.hari(hariIni));
	const rentang = $derived(keranjang.rentang(hariIni, toko.sekarang));
	const jumlahHari = $derived(hariSewa(awalHari(rentangHari.dari), awalHari(rentangHari.sampai)));

	let rak = $state<string>('semua');
	let cari = $state('');
	let cariBuka = $state(false);

	type Entri =
		| { jenis: 'unit'; x: Unit; alasan: ReturnType<typeof cekUnit> }
		| { jenis: 'paket'; x: Paket; alasan: ReturnType<typeof cekPaket> };

	const entri = $derived.by((): Entri[] => {
		const ctx = toko.konteks;
		const k = keranjang.keranjang;
		const units: Entri[] = d.units
			.filter((u) => u.status !== 'nonaktif')
			.map((u) => ({ jenis: 'unit', x: u, alasan: cekUnit(u, rentang, ctx, { keranjang: k }) }));
		const paket: Entri[] = d.paket.map((p) => ({
			jenis: 'paket',
			x: p,
			alasan: cekPaket(p, rentang, ctx, { keranjang: k })
		}));
		return [...units, ...paket];
	});
	const rakDari = (e: Entri) => (e.jenis === 'paket' ? 'paket' : e.x.rak);
	const cocok = (e: Entri) =>
		(rak === 'semua' || rakDari(e) === rak) &&
		(!cari.trim() || `${e.x.nama} ${e.x.kode}`.toLowerCase().includes(cari.trim().toLowerCase()));
	// Tetap di grid kalau alasannya hanya bentrok dengan keranjang (bisa dibatalkan di tempat).
	const diGrid = (e: Entri) =>
		!e.alasan || e.alasan.jenis === 'dipilih-terpisah' || e.alasan.jenis === 'di-paket';
	const bisa = $derived(entri.filter((e) => cocok(e) && diGrid(e)));
	const tidak = $derived(entri.filter((e) => cocok(e) && !diGrid(e)));

	const jumlahRak = $derived.by(() => {
		const m: Record<string, number> = { semua: entri.length };
		for (const e of entri) m[rakDari(e)] = (m[rakDari(e)] ?? 0) + 1;
		return m;
	});
	const terpilih = (e: Entri) =>
		(e.jenis === 'unit' ? keranjang.unitIds : keranjang.paketIds).includes(e.x.id);
	const total = $derived(
		tarifTiket(
			{
				item: [
					...keranjang.unitIds.map((unitId) => ({ unitId })),
					...keranjang.paketIds.map((paketId) => ({ paketId }))
				]
			},
			d.units,
			d.paket
		) * jumlahHari
	);

	/** "BALIK 20.15": unit masih di luar tapi kembali sebelum tanggal ambil. */
	function lencana(e: Entri) {
		if (e.jenis !== 'unit') return null;
		const t = d.tiket.find(
			(t) =>
				t.status === 'di-luar' &&
				t.item.some((it) => it.unitId === e.x.id) &&
				ms(t.janjiBalik) <= rentang.mulai
		);
		return t
			? `BALIK ${hariKe(t.janjiBalik) === hariIni ? jam(t.janjiBalik) : tanggal(t.janjiBalik).toUpperCase()}`
			: null;
	}

	// ---------- Tanggal ----------
	let sheetTanggal = $state(false);
	const keIsoTgl = (h: number) => new Date(awalHari(h) + 12 * 3_600_000).toISOString().slice(0, 10);
	const dariIsoTgl = (s: string) => hariKe(Date.parse(`${s}T12:00:00+07:00`));
	let inDari = $state('');
	let inSampai = $state('');
	let galatTgl = $state<string | null>(null);
	function bukaTanggal() {
		inDari = keIsoTgl(rentangHari.dari);
		inSampai = keIsoTgl(rentangHari.sampai);
		galatTgl = null;
		sheetTanggal = true;
	}
	async function simpanTanggal(e: SubmitEvent) {
		e.preventDefault();
		if (!inDari || !inSampai) return void (galatTgl = 'Isi tanggal ambil dan tanggal balik.');
		const a = dariIsoTgl(inDari);
		const b = dariIsoTgl(inSampai);
		if (a < hariIni) return void (galatTgl = 'Tanggal ambil paling cepat hari ini.');
		if (b <= a) return void (galatTgl = 'Tanggal balik harus setelah tanggal ambil, minimal 1 hari.');
		sheetTanggal = false;
		// A7: kartu yang jadi tidak tersedia pindah ke baris bawah.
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
	const labelTgl = $derived.by(() => {
		const a = new Date(awalHari(rentangHari.dari) + 43_200_000);
		const b = new Date(awalHari(rentangHari.sampai) + 43_200_000);
		const f = (x: Date, o: Intl.DateTimeFormatOptions) =>
			x.toLocaleDateString('id-ID', { ...o, timeZone: 'Asia/Jakarta' });
		const bln = f(b, { month: 'short' }).replace('.', '').toUpperCase();
		return {
			pendek: `${f(a, { day: 'numeric' })} → ${f(b, { day: 'numeric' })} ${bln}`,
			panjang: `${f(a, { weekday: 'long', day: 'numeric' })} sampai ${f(b, { weekday: 'long', day: 'numeric', month: 'long' })}`
		};
	});
	// D09: katalog bisa dilihat sebagai foto atau model 3D. Pilihan diingat di perangkat ini.
	let tampilan = $state<'foto' | '3d'>('foto');
	try {
		if (localStorage.getItem('sewain:katalog') === '3d') tampilan = '3d';
	} catch {
		// abaikan
	}
	function aturTampilan(t: 'foto' | '3d') {
		tampilan = t;
		try {
			localStorage.setItem('sewain:katalog', t);
		} catch {
			// abaikan
		}
	}
	const entriPamer = $derived<EntriPamer[]>(
		[...bisa, ...tidak].map((e) => {
			const a = e.alasan && !terpilih(e) ? teksAlasan(e.alasan, d, rentang.mulai) : null;
			return { jenis: e.jenis, x: e.x, alasan: a?.teks ?? null, merah: a?.merah, terpilih: terpilih(e) };
		})
	);
	const CHIP = ['semua', 'kamera', 'lensa', 'audio-gimbal', 'paket'];
</script>

<svelte:head><title>Barang · Sewain</title></svelte:head>

<div class="halaman gap-3! pb-[90px] lg:pb-0">
	<header class="flex items-center gap-1.5 min-[380px]:gap-2">
		<h1 class="m-0 flex-1 text-h1">
			Barang<span class="sr-only">: pilih untuk tiket sewa</span>
		</h1>
		<div
			role="radiogroup"
			use:radioGrup
			aria-label="Tampilan katalog"
			class="flex rounded-md bg-slot p-0.5 kaca:rounded-full"
		>
			{#each [{ id: 'foto', label: 'Foto', ikon: 'gambar' }, { id: '3d', label: '3D', ikon: 'kubus' }] as const as o (o.id)}
				<button
					type="button"
					role="radio"
					aria-checked={tampilan === o.id}
					aria-label="Tampilan {o.label}"
					onclick={() => aturTampilan(o.id)}
					class="flex h-9 min-w-11 items-center justify-center gap-1.5 rounded-sm px-2 text-label font-semibold kaca:rounded-full {tampilan ===
					o.id
						? 'bg-sf text-tx shadow-[0_1px_2px_rgb(0_0_0/0.12)]'
						: 'text-mu hover:text-tx'}"
				>
					<Ikon nama={o.ikon} ukuran={16} /><span class="hidden sm:inline" aria-hidden="true">{o.label}</span>
				</button>
			{/each}
		</div>
		<button
			type="button"
			onclick={bukaTanggal}
			aria-label="Ubah tanggal sewa, sekarang {labelTgl.panjang}"
			class="flex h-10 items-center gap-1.5 rounded-md border border-dashed border-ln bg-sf px-2 text-tx min-[380px]:px-2.5"
		>
			<span class="text-mu"><Ikon nama="jadwal" ukuran={16} /></span>
			<span class="font-mono text-ket whitespace-nowrap">{labelTgl.pendek}</span>
			<span class="text-mu max-[379px]:hidden"><Ikon nama="bawah" ukuran={14} tebal={2} /></span>
		</button>
		<button
			type="button"
			aria-label="Cari barang"
			aria-expanded={cariBuka}
			onclick={() => (cariBuka = !cariBuka)}
			class="flex size-10 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="cari" />
		</button>
	</header>

	{#if cariBuka}
		<label class="flex h-11 items-center gap-2 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 text-mu">
			<Ikon nama="cari" ukuran={16} /><span class="sr-only">Cari nama atau kode barang</span>
			<!-- svelte-ignore a11y_autofocus -->
			<input
				bind:value={cari}
				autofocus
				type="search"
				placeholder="Nama atau kode, misalnya CAM-04"
				class="min-w-0 flex-1 border-0 bg-transparent text-kecil text-tx outline-none"
			/>
		</label>
	{/if}

	<div role="group" aria-label="Rak" class="-mr-5 flex [scrollbar-width:none] gap-1.5 overflow-x-auto pr-5">
		{#each CHIP as c (c)}
			<Chip titik aktif={rak === c} jumlah={jumlahRak[c] ?? 0} onclick={() => (rak = c)} class="h-[34px]!">
				{c === 'semua' ? 'Semua' : RAK_PENDEK[c]}
			</Chip>
		{/each}
	</div>

	{#if tampilan === '3d' && !muat.aktif}
		{#if entriPamer.length}
			<RuangPamer entri={entriPamer} units={d.units} onpilih={(e) => keranjang.togel(e.jenis, e.x.id)} />
		{:else}
			<EmptyState judul="Tidak ada barang yang cocok" teks="Coba rak lain atau hapus kata pencarian." />
		{/if}
	{:else}
		<section aria-labelledby="judul-bisa" class="flex flex-col gap-2" aria-busy={muat.aktif}>
			<h2 id="judul-bisa" class="label-seksi m-0 font-normal">Bisa disewa · ketuk untuk pilih</h2>
			<div class="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
				{#if muat.aktif}
					<SkeletonKatalog jumlah={4} />
				{:else}
					{#each bisa as e (e.x.id)}
						{@const alasanKeranjang = e.alasan ? teksAlasan(e.alasan, d, rentang.mulai).teks : null}
						<KartuKatalog
							id={e.x.id}
							nama={e.x.nama}
							kode={e.jenis === 'unit' ? e.x.kode : undefined}
							sub={e.jenis === 'paket'
								? [
										...e.x.unitIds.map(
											(id) => (d.units.find((u) => u.id === id)?.namaPendek ?? '').split(' ')[0]
										),
										...(e.x.komponen ?? []).map((k) => k.nama.split(' ')[0].toLowerCase())
									].join(', ')
								: undefined}
							tarif="{ribu(e.x.tarifHarian)}/hr"
							foto={e.x.foto}
							terpilih={terpilih(e)}
							nonaktif={terpilih(e) ? null : alasanKeranjang}
							lencana={lencana(e)}
							onpilih={() => keranjang.togel(e.jenis, e.x.id)}
						/>
					{:else}
						<div class="col-span-full">
							<EmptyState
								judul={d.units.length ? 'Tidak ada yang bisa disewa di tanggal itu' : 'Rak masih kosong'}
								teks={d.units.length
									? 'Coba geser tanggal atau pilih rak lain.'
									: 'Tambahkan unit pertamamu di Barang & komponen.'}
							>
								{#snippet aksi()}
									{#if d.units.length}<Button ukuran="sedang" varian="sekunder" onclick={bukaTanggal}>
											Ubah tanggal
										</Button>
									{:else}<Button ukuran="sedang" href="/rak/baru">Tambah unit</Button>{/if}
								{/snippet}
							</EmptyState>
						</div>
					{/each}
				{/if}
			</div>
		</section>

		{#if tidak.length && !muat.aktif}
			<section aria-labelledby="judul-tidak" class="flex flex-col gap-2" use:fadeMasuk>
				<h2 id="judul-tidak" class="label-seksi m-0 font-normal">
					Tidak bisa di tanggal itu · {tidak.length}
				</h2>
				<!-- Wadah gulir bisa difokus supaya baris ini bisa digeser dengan panah keyboard. -->
				<!-- Wadah gulir harus bisa difokus keyboard (axe: scrollable-region-focusable). -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div
					role="region"
					tabindex="0"
					aria-label="Geser ke samping untuk melihat semua"
					class="-mr-5 [scrollbar-width:none] overflow-x-auto pr-5 lg:mr-0"
				>
					<ul class="m-0 flex list-none gap-2 p-0 lg:flex-wrap">
						{#each tidak as e (e.x.id)}
							{@const a = teksAlasan(e.alasan!, d, rentang.mulai)}
							<li data-flip-id="kat-{e.x.id}" class="flex w-[116px] shrink-0 flex-col gap-1 lg:w-[140px]">
								<Foto
									src={e.x.foto[0]}
									alt=""
									redup
									class="h-[66px] w-full rounded-sm lg:h-[80px]"
									sizes="140px"
								/>
								<span class="truncate text-ket font-semibold">{e.x.nama}</span>
								<span class="text-seksi {a.merah ? 'font-semibold text-late-ink' : 'text-mu'}">{a.teks}</span>
							</li>
						{/each}
					</ul>
				</div>
			</section>
		{/if}
	{/if}

	{#if keranjang.jumlah}
		<BarTotal jumlah={keranjang.jumlah} hari={jumlahHari} {total} href="/tiket/baru" />
	{/if}
</div>

<Sheet bind:buka={sheetTanggal} judul="Tanggal sewa">
	<form id="form-tanggal" novalidate onsubmit={simpanTanggal} class="flex flex-col gap-3">
		<div class="grid grid-cols-2 gap-3">
			<label class="flex flex-col gap-1.5 text-label font-semibold">
				Ambil
				<input
					type="date"
					bind:value={inDari}
					min={keIsoTgl(hariIni)}
					class="h-12 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 font-mono text-kecil text-tx"
					aria-describedby={galatTgl ? 'tgl-err' : undefined}
				/>
			</label>
			<label class="flex flex-col gap-1.5 text-label font-semibold">
				Balik
				<input
					type="date"
					bind:value={inSampai}
					min={keIsoTgl(hariIni + 1)}
					class="h-12 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 font-mono text-kecil text-tx"
					aria-describedby={galatTgl ? 'tgl-err' : undefined}
				/>
			</label>
		</div>
		<p class="m-0 text-ket text-mu">
			Hari sewa dihitung dari selisih tanggal. Jam ambil dan jam balik diisi saat membuat tiket.
		</p>
		{#if galatTgl}<p id="tgl-err" role="alert" class="m-0 text-ket font-semibold text-err-ink">
				{galatTgl}
			</p>{/if}
	</form>
	{#snippet aksi()}
		<Button varian="sekunder" ukuran="sedang" onclick={() => (sheetTanggal = false)}>Batal</Button>
		<Button ukuran="sedang" type="submit" form="form-tanggal">Pakai tanggal ini</Button>
	{/snippet}
</Sheet>

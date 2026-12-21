<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { barisSewa, hariSewa, hitungTagihan, type Konteks } from '$lib/domain/aturan';
	import { buatPermintaan, type Bentrok } from '$lib/domain/permintaan';
	import type { ItemTiket, JenisJaminan, Permintaan } from '$lib/domain/types';
	import { hariKe, menitDariJam, pada } from '$lib/domain/waktu';
	import { cekJam, type Galat } from '$lib/form';
	import { jam as fJam, rupiah, tanggal } from '$lib/format';
	import { GalatSimpan } from '$lib/data/repo';
	import { keranjang } from '$lib/stores/keranjang.svelte';
	import { penyewa } from '$lib/stores/penyewa.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { repo } from '$lib/stores/toko.svelte';
	import { namaBarang, teksAlasanPenyewa } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Field from '$lib/ui/Field.svelte';
	import { fokusGalatPertama } from '$lib/ui/fokusGalat';
	import Ikon from '$lib/ui/Ikon.svelte';
	import PilihanRadio from '$lib/ui/PilihanRadio.svelte';
	import RingkasanGalat from '$lib/ui/RingkasanGalat.svelte';

	// M9: penyewa mengajukan booking. Toko melihatnya langsung di tab lain dan menerima atau menolak.
	const toko = $derived(penyewa.tokoDari(page.params.id ?? ''));
	const d = $derived(toko?.data);
	const sekarang = $derived(penyewa.sekarang);
	const hariIni = $derived(hariKe(sekarang));
	const { dari, sampai } = keranjang.hari(hariKe(penyewa.sekarang));
	const item: ItemTiket[] = [
		...keranjang.unitIds.map((unitId) => ({ unitId })),
		...keranjang.paketIds.map((paketId) => ({ paketId }))
	];

	let jamAmbil = $state('10.00');
	let jamBalik = $state('17.00');
	let jaminan = $state<JenisJaminan | undefined>(undefined);
	let catatan = $state('');
	let galat = $state<Galat>({});
	let ringkasan = $state<Galat | null>(null);
	let bentrok = $state<Bentrok[]>([]);
	let pesan = $state<string | null>(null);
	let kotakPesan = $state<HTMLElement>();
	let proses = $state(false);

	const waktu = $derived.by(() => {
		try {
			return { ambil: pada(dari, jamAmbil), balik: pada(sampai, jamBalik) };
		} catch {
			return null;
		}
	});
	const baris = $derived(
		d ? barisSewa(item, waktu ? hariSewa(waktu.ambil, waktu.balik) : sampai - dari, d.units, d.paket) : []
	);
	const total = $derived(hitungTagihan(baris, []).total);

	const LABEL: Record<string, string> = {
		jamAmbil: 'Jam ambil',
		jamBalik: 'Janji balik',
		jaminan: 'Jaminan',
		catatan: 'Catatan'
	};
	const URUTAN = ['jamAmbil', 'jamBalik', 'jaminan', 'catatan'];
	const dalamJamBuka = (j: string) =>
		!!d &&
		menitDariJam(j) >= menitDariJam(d.toko.jamBuka) &&
		menitDariJam(j) <= menitDariJam(d.toko.jamTutup);
	const cek: Record<string, () => string | null> = {
		jamAmbil: () => {
			const g = cekJam(jamAmbil, 'Jam ambil');
			if (g) return g;
			if (!dalamJamBuka(jamAmbil))
				return `Toko buka ${d?.toko.jamBuka} sampai ${d?.toko.jamTutup}. Pilih jam di rentang itu.`;
			if (dari === hariIni && pada(dari, jamAmbil) <= sekarang)
				return `Jam ambil sudah lewat. Paling cepat ${fJam(sekarang + 30 * 60_000)}.`;
			return null;
		},
		jamBalik: () => {
			const g = cekJam(jamBalik, 'Janji balik');
			if (g) return g;
			return dalamJamBuka(jamBalik)
				? null
				: `Toko tutup ${d?.toko.jamTutup}. Pilih janji balik sebelum jam itu.`;
		},
		jaminan: () =>
			jaminan ? null : 'Pilih jaminan yang akan kamu tinggalkan di toko: KTP, KTM, SIM, atau lainnya.',
		catatan: () =>
			catatan.length > 200 ? `Catatan terlalu panjang (${catatan.length}/200). Persingkat sedikit.` : null
	};
	const blur = (id: string) => () => (galat[id] = cek[id]());

	async function kirim(e: SubmitEvent) {
		e.preventDefault();
		const g: Galat = {};
		for (const id of URUTAN) g[id] = cek[id]();
		galat = g;
		bentrok = [];
		pesan = null;
		if (Object.values(g).some(Boolean) || !toko || !d || !waktu || !sesi.penyewa) {
			ringkasan = { ...g };
			return fokusGalatPertama(g, URUTAN);
		}
		proses = true;
		const akun = sesi.penyewa;
		let hasil: ReturnType<typeof buatPermintaan> | null = null;
		try {
			// Baca, ubah, simpan: kode BK dan cek bentrok memakai daftar booking terbaru di penyimpanan.
			repo().ubahPermintaan(d.toko.id, (semua) => {
				const ctx: Konteks = {
					units: d.units,
					paket: d.paket,
					tiket: repo().muatToko(d.toko.id)?.tiket ?? d.tiket,
					servis: d.servis,
					permintaan: semua,
					sekarang,
					toleransiMenit: d.toko.toleransiMenit
				};
				hasil = buatPermintaan(
					{
						akunPenyewaId: akun.id,
						nama: akun.nama,
						wa: akun.wa,
						item,
						ambil: waktu.ambil,
						janjiBalik: waktu.balik,
						jaminan: jaminan!,
						catatan
					},
					ctx,
					d.toko,
					semua,
					(awalan) => `${awalan}-${Date.now().toString(36)}`
				);
				if (hasil.ok) semua.push(hasil.permintaan);
			});
		} catch (err) {
			proses = false;
			return toast.tampil(err instanceof GalatSimpan ? err.message : 'Booking gagal disimpan.', 'galat');
		}
		proses = false;
		const h = hasil as ReturnType<typeof buatPermintaan> | null;
		if (!h) return;
		if (!h.ok) {
			bentrok = h.bentrok ?? [];
			pesan = h.pesan;
			ringkasan = null;
			await tick();
			return kotakPesan?.focus();
		}
		const p: Permintaan = h.permintaan;
		keranjang.kosongkan();
		penyewa.muatUlang();
		toast.tampil(`Booking ${p.kode} terkirim ke ${d.toko.nama}. Kabarnya muncul di Sewaku.`, 'ok');
		goto(`/sewa/${p.kode}`, { replaceState: true });
	}
</script>

<svelte:head><title>Ajukan booking · Sewain</title></svelte:head>

{#if !d || !item.length}
	<div class="halaman">
		<h1 class="m-0 text-h1">Ajukan booking</h1>
		<EmptyState judul="Belum ada barang yang dipilih" teks="Pilih barang dan tanggal di katalog toko dulu.">
			{#snippet aksi()}<Button ukuran="sedang" href={d ? `/sewa/toko/${d.toko.id}` : '/sewa/cari'}>
					Ke katalog
				</Button>{/snippet}
		</EmptyState>
	</div>
{:else}
	<div class="halaman mx-auto w-full max-w-[640px]">
		<a
			href="/sewa/toko/{d.toko.id}"
			class="flex items-center gap-1 self-start text-label font-semibold text-link no-underline"
		>
			<Ikon nama="kiri" ukuran={16} tebal={2} />Ganti barang atau tanggal
		</a>
		<div>
			<p class="label-seksi m-0">{d.toko.nama}</p>
			<h1 class="m-0 mt-1 text-h1">Ajukan booking</h1>
			<p class="m-0 mt-1.5 text-kecil text-mu">
				Toko akan menerima atau menolak. Barangnya kami tahan untukmu sampai toko menjawab.
			</p>
		</div>

		{#if ringkasan}<RingkasanGalat galat={ringkasan} label={LABEL} />{/if}
		{#if pesan}
			<div
				bind:this={kotakPesan}
				tabindex="-1"
				role="alert"
				class="flex flex-col gap-1.5 rounded-md border border-late-line bg-late-soft p-3 text-label text-late-ink outline-none"
			>
				<p class="m-0 flex items-center gap-1.5 font-bold">
					<Ikon nama="seru" ukuran={16} tebal={2.2} />{pesan}
				</p>
				{#if bentrok.length}
					<ul class="m-0 flex flex-col gap-0.5 pl-6">
						{#each bentrok as b (b.item.unitId ?? b.item.paketId)}
							<li><strong>{namaBarang({ item: [b.item] }, d)}</strong>: {teksAlasanPenyewa(b.alasan)}</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}

		<section aria-labelledby="judul-isi" class="rounded-lg border border-ln bg-sf">
			<h2 id="judul-isi" class="label-seksi m-0 px-4 pt-3.5 font-normal">
				Barang · {tanggal(pada(dari, '12.00'))} sampai {tanggal(pada(sampai, '12.00'))}
			</h2>
			<ul class="m-0 flex list-none flex-col gap-1.5 px-4 py-3 font-mono text-ket">
				{#each baris as b (b.ref)}
					<li class="flex justify-between gap-3">
						<span class="text-tx-2">{b.label}</span><span>{rupiah(b.jumlah)}</span>
					</li>
				{/each}
			</ul>
			<div aria-hidden="true" class="sobekan" style="--lubang: var(--bg)"></div>
			<div class="flex items-baseline justify-between gap-3 px-4 py-3">
				<span class="text-kecil text-mu">Perkiraan biaya, dibayar di toko</span>
				<span class="font-mono text-besar font-semibold whitespace-nowrap">{rupiah(total)}</span>
			</div>
		</section>

		<form novalidate onsubmit={kirim} class="flex flex-col gap-3">
			<div class="grid grid-cols-2 gap-3">
				<Field
					id="jamAmbil"
					label="Jam ambil"
					tinggi={46}
					mono
					inputmode="numeric"
					bind:value={jamAmbil}
					error={galat.jamAmbil}
					bantuan={tanggal(pada(dari, '12.00'))}
					onblur={blur('jamAmbil')}
				/>
				<Field
					id="jamBalik"
					label="Janji balik"
					tinggi={46}
					mono
					inputmode="numeric"
					bind:value={jamBalik}
					error={galat.jamBalik}
					bantuan={tanggal(pada(sampai, '12.00'))}
					onblur={blur('jamBalik')}
				/>
			</div>
			<PilihanRadio
				nama="jaminan"
				legend="Jaminan yang ditinggal di toko"
				bind:value={jaminan}
				error={galat.jaminan}
				pilihan={[
					{ nilai: 'KTP', label: 'KTP' },
					{ nilai: 'KTM', label: 'KTM' },
					{ nilai: 'SIM', label: 'SIM' },
					{ nilai: 'lainnya', label: 'Lainnya' }
				]}
			/>
			<div class="flex flex-col gap-1.5" data-field="catatan">
				<label for="catatan" class="text-label font-semibold">Catatan untuk toko (boleh kosong)</label>
				<textarea
					id="catatan"
					bind:value={catatan}
					rows="2"
					maxlength="240"
					onblur={blur('catatan')}
					aria-invalid={galat.catatan ? 'true' : undefined}
					aria-describedby={galat.catatan ? 'catatan-err' : undefined}
					placeholder="Misalnya: untuk foto wisuda, minta hood juga."
					class="rounded-md border-[1.5px] bg-sf px-3.5 py-2.5 text-isi text-tx placeholder:text-mu {galat.catatan
						? 'border-err'
						: 'border-ln-2'}"></textarea>
				{#if galat.catatan}<span id="catatan-err" class="text-ket font-semibold text-err-ink">
						{galat.catatan}
					</span>{/if}
			</div>
			<p class="m-0 rounded-md bg-sf-2 px-3.5 py-2.5 text-ket text-tx-2">
				Atas nama <strong>{sesi.penyewa?.nama}</strong> · WA
				<span class="font-mono">{sesi.penyewa?.wa}</span>. Lewat {d.toko.toleransiMenit} menit dari janji balik
				kena denda {rupiah(d.toko.dendaPerJam)} per jam.
			</p>
			<Button type="submit" penuh disabled={proses}>{proses ? 'Mengirim…' : 'Kirim booking'}</Button>
		</form>
	</div>
{/if}

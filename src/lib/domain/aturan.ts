// Aturan bisnis PRD bagian 7, sebagai fungsi murni. Komponen UI tidak menghitung sendiri.
import type {
	BarisTagihan,
	CekKomponen,
	ID,
	Komponen,
	Paket,
	Pembayaran,
	Permintaan,
	Rupiah,
	Servis,
	StatusPermintaan,
	StatusTiket,
	Tiket,
	Toko,
	Unit
} from './types';
import { HARI, JAM, MENIT, hariKe, ms } from './waktu';

/** Rentang waktu `[mulai, selesai)` dalam milidetik. */
export interface Rentang {
	mulai: number;
	selesai: number;
}

export const beririsan = (a: Rentang, b: Rentang) => a.mulai < b.selesai && b.mulai < a.selesai;

export interface Konteks {
	units: Unit[];
	paket: Paket[];
	tiket: Tiket[];
	servis: Servis[];
	/** (M9) booking penyewa; yang masih menunggu ikut menahan unit */
	permintaan?: Permintaan[];
	sekarang: number;
	toleransiMenit: number;
}

export interface Keranjang {
	unitIds: ID[];
	paketIds: ID[];
}

// ---------- Status tiket ----------

export const isTelat = (t: Tiket, sekarang: number, toleransiMenit: number) =>
	t.status === 'di-luar' && sekarang > ms(t.janjiBalik) + toleransiMenit * MENIT;

export function statusTiket(t: Tiket, sekarang: number, toleransiMenit: number): StatusTiket {
	return isTelat(t, sekarang, toleransiMenit) ? 'telat' : t.status;
}

/** Masih menunggu saat jam ambil sudah lewat berarti kedaluwarsa (dihitung, seperti telat). */
export function statusPermintaan(
	p: Pick<Permintaan, 'status' | 'ambil'>,
	sekarang: number
): StatusPermintaan {
	return p.status === 'menunggu' && sekarang >= ms(p.ambil) ? 'kedaluwarsa' : p.status;
}

/** Semua unit yang ditahan tiket atau booking, paket dikembangkan menjadi unit anggotanya. */
export function unitIdsTiket(t: Pick<Tiket, 'item'>, paket: Paket[]): ID[] {
	const ids = new Set<ID>();
	for (const it of t.item) {
		if (it.unitId) ids.add(it.unitId);
		if (it.paketId) paket.find((p) => p.id === it.paketId)?.unitIds.forEach((u) => ids.add(u));
	}
	return [...ids];
}

/**
 * Rentang yang ditahan tiket aktif. Barang yang sedang di luar menahan unit paling tidak sampai
 * sekarang, dan tiket telat menahan unit sampai diterima.
 */
export function rentangTiket(t: Tiket, sekarang: number, toleransiMenit: number): Rentang | null {
	if (t.status === 'selesai' || t.status === 'batal') return null;
	const mulai = ms(t.ambil);
	let selesai = ms(t.janjiBalik);
	if (t.status === 'di-luar') selesai = Math.max(selesai, sekarang);
	if (isTelat(t, sekarang, toleransiMenit)) selesai = Infinity;
	return { mulai, selesai };
}

export function rentangServis(s: Servis): Rentang {
	const mulai = ms(s.mulai);
	// Servis tanpa tanggal selesai menahan unit tanpa batas.
	return { mulai, selesai: s.selesai ? ms(s.selesai) : Infinity };
}

// ---------- Ketersediaan ----------

export type Alasan =
	| { jenis: 'tiket'; tiket: Tiket; telat: boolean }
	| { jenis: 'servis'; servis?: Servis }
	| { jenis: 'nonaktif' }
	| { jenis: 'di-paket'; paket: Paket }
	| { jenis: 'dipilih-terpisah'; unit: Unit }
	| { jenis: 'anggota'; unit: Unit; alasan: Alasan }
	| { jenis: 'diajukan'; permintaan: Permintaan };

interface OpsiCek {
	keranjang?: Keranjang;
	/** abaikan tiket ini (misalnya saat mengubah tiket itu sendiri) */
	kecualiTiketId?: ID;
	/** abaikan booking ini (saat toko menimbang booking itu sendiri) */
	kecualiPermintaanId?: ID;
}

/** `null` artinya tersedia. Kalau tidak, alasannya. */
export function cekUnit(unit: Unit, rentang: Rentang, ctx: Konteks, opsi: OpsiCek = {}): Alasan | null {
	if (unit.status === 'nonaktif') return { jenis: 'nonaktif' };
	if (unit.status === 'servis') return { jenis: 'servis' };

	const pk = opsi.keranjang?.paketIds
		.map((id) => ctx.paket.find((p) => p.id === id))
		.find((p) => p?.unitIds.includes(unit.id));
	if (pk) return { jenis: 'di-paket', paket: pk };

	const servis = ctx.servis.find((s) => s.unitId === unit.id && beririsan(rentangServis(s), rentang));
	if (servis) return { jenis: 'servis', servis };

	let bentrok: Tiket | undefined;
	let telat = false;
	for (const t of ctx.tiket) {
		if (t.id === opsi.kecualiTiketId || !unitIdsTiket(t, ctx.paket).includes(unit.id)) continue;
		const r = rentangTiket(t, ctx.sekarang, ctx.toleransiMenit);
		if (!r || !beririsan(r, rentang)) continue;
		const tTelat = isTelat(t, ctx.sekarang, ctx.toleransiMenit);
		// Tiket telat paling penting untuk ditampilkan, lalu yang paling awal.
		if (!bentrok || (tTelat && !telat) || (tTelat === telat && ms(t.ambil) < ms(bentrok.ambil))) {
			bentrok = t;
			telat = tTelat;
		}
	}
	if (bentrok) return { jenis: 'tiket', tiket: bentrok, telat };

	// Booking yang masih menunggu menahan unit sampai ditanggapi atau kedaluwarsa.
	const diajukan = ctx.permintaan?.find(
		(p) =>
			p.id !== opsi.kecualiPermintaanId &&
			statusPermintaan(p, ctx.sekarang) === 'menunggu' &&
			unitIdsTiket(p, ctx.paket).includes(unit.id) &&
			beririsan({ mulai: ms(p.ambil), selesai: ms(p.janjiBalik) }, rentang)
	);
	return diajukan ? { jenis: 'diajukan', permintaan: diajukan } : null;
}

export const isUnitTersedia = (unit: Unit, rentang: Rentang, ctx: Konteks, opsi?: OpsiCek) =>
	cekUnit(unit, rentang, ctx, opsi) === null;

/** Paket tersedia kalau semua anggotanya tersedia dan tidak ada yang dipilih terpisah. */
export function cekPaket(paket: Paket, rentang: Rentang, ctx: Konteks, opsi: OpsiCek = {}): Alasan | null {
	const anggota = paket.unitIds.map((id) => ctx.units.find((u) => u.id === id)).filter((u) => !!u);
	const terpisah = anggota.find((u) => opsi.keranjang?.unitIds.includes(u.id));
	if (terpisah) return { jenis: 'dipilih-terpisah', unit: terpisah };
	for (const u of anggota) {
		const a = cekUnit(u, rentang, ctx, {
			kecualiTiketId: opsi.kecualiTiketId,
			kecualiPermintaanId: opsi.kecualiPermintaanId
		});
		if (a) return { jenis: 'anggota', unit: u, alasan: a };
	}
	return null;
}

export const isPaketTersedia = (paket: Paket, rentang: Rentang, ctx: Konteks, opsi?: OpsiCek) =>
	cekPaket(paket, rentang, ctx, opsi) === null;

// ---------- Uang ----------

/** Selisih tanggal kalender (WIB) antara ambil dan janji balik, minimal 1. */
export const hariSewa = (ambil: string | number, janjiBalik: string | number) =>
	Math.max(1, hariKe(janjiBalik) - hariKe(ambil));

export function tarifItem(it: { unitId?: ID; paketId?: ID }, units: Unit[], paket: Paket[]): Rupiah {
	if (it.paketId) return paket.find((p) => p.id === it.paketId)?.tarifHarian ?? 0;
	return units.find((u) => u.id === it.unitId)?.tarifHarian ?? 0;
}

/** Tarif per hari satu tiket. Tarif paket menggantikan jumlah tarif unitnya. */
export const tarifTiket = (t: Pick<Tiket, 'item'>, units: Unit[], paket: Paket[]) =>
	t.item.reduce((s, it) => s + tarifItem(it, units, paket), 0);

export interface Denda {
	telatMenit: number;
	/** jam penuh yang didenda */
	jam: number;
	/** hari sewa tambahan kalau telat lebih dari 12 jam */
	hariTambahan: number;
	jumlah: Rupiah;
}

/**
 * Toleransi beberapa menit, lalu denda per jam penuh. Lebih dari 12 jam dihitung sebagai hari sewa
 * tambahan (per 24 jam yang dimulai).
 */
export function hitungDendaTelat(
	janjiBalik: string | number,
	kembali: string | number,
	aturan: Pick<Toko, 'dendaPerJam' | 'toleransiMenit'>,
	tarifHarian: Rupiah
): Denda {
	const telat = ms(kembali) - ms(janjiBalik);
	const telatMenit = Math.max(0, Math.floor(telat / MENIT));
	if (telatMenit <= aturan.toleransiMenit) return { telatMenit, jam: 0, hariTambahan: 0, jumlah: 0 };
	if (telat > 12 * JAM) {
		const hariTambahan = Math.ceil(telat / HARI);
		return { telatMenit, jam: 0, hariTambahan, jumlah: hariTambahan * tarifHarian };
	}
	const jam = Math.floor(telat / JAM);
	return { telatMenit, jam, hariTambahan: 0, jumlah: jam * aturan.dendaPerJam };
}

const angka = (n: number) => new Intl.NumberFormat('id-ID').format(n);

export function barisDenda(
	d: Denda,
	aturan: Pick<Toko, 'dendaPerJam'>,
	tarifHarian: Rupiah
): BarisTagihan | null {
	if (d.jumlah <= 0) return null;
	const label =
		d.hariTambahan > 0
			? `Telat lebih dari 12 jam, ${d.hariTambahan} hari × ${angka(tarifHarian)}`
			: `Telat ${d.jam} jam × ${angka(aturan.dendaPerJam)}`;
	return { jenis: 'telat', label, jumlah: d.jumlah };
}

/** Komponen yang kurang saat kembali menjadi baris tagihan ganti. Yang tidak dicek dianggap tidak ada. */
export function hitungGantiKomponen(komponen: Komponen[], cek: CekKomponen[]): BarisTagihan[] {
	const baris: BarisTagihan[] = [];
	for (const k of komponen) {
		const ada = cek.find((c) => c.komponenId === k.id)?.jumlahAda ?? 0;
		const kurang = k.jumlah - Math.min(Math.max(ada, 0), k.jumlah);
		if (kurang > 0)
			baris.push({ jenis: 'ganti', label: `${k.nama} ×${kurang}`, jumlah: kurang * k.hargaGanti });
	}
	return baris;
}

export type StatusBayar = 'belum bayar' | 'DP' | 'lunas';

export function hitungTagihan(baris: BarisTagihan[], pembayaran: Pick<Pembayaran, 'jumlah'>[]) {
	const total = baris.reduce((s, b) => s + b.jumlah, 0);
	const dibayar = pembayaran.reduce((s, p) => s + p.jumlah, 0);
	const sisa = total - dibayar;
	const status: StatusBayar = sisa <= 0 ? 'lunas' : dibayar > 0 ? 'DP' : 'belum bayar';
	return { total, dibayar, sisa, status };
}

/** Baris sewa per item: "Sewa 2 hari × 85.000". */
export function barisSewa(item: Tiket['item'], hari: number, units: Unit[], paket: Paket[]): BarisTagihan[] {
	return item.map((it) => {
		const tarif = tarifItem(it, units, paket);
		const nama = it.paketId
			? paket.find((p) => p.id === it.paketId)?.nama
			: units.find((u) => u.id === it.unitId)?.nama;
		return {
			jenis: 'sewa',
			label:
				item.length > 1 ? `${nama}, ${hari} hari × ${angka(tarif)}` : `Sewa ${hari} hari × ${angka(tarif)}`,
			jumlah: hari * tarif,
			ref: it.paketId ?? it.unitId
		};
	});
}

// ---------- Balik modal ----------

/**
 * Pendapatan sewa unit dari tiket yang sudah berjalan (di luar atau selesai). Pendapatan paket dibagi
 * ke anggotanya sebanding tarif harian masing-masing.
 */
export function pendapatanUnit(unit: Unit, tiket: Tiket[], paket: Paket[], units: Unit[]): Rupiah {
	let total = 0;
	for (const t of tiket) {
		if (t.status !== 'di-luar' && t.status !== 'selesai') continue;
		for (const b of t.tagihan) {
			if (b.jenis !== 'sewa' || !b.ref) continue;
			if (b.ref === unit.id) total += b.jumlah;
			const p = paket.find((x) => x.id === b.ref);
			if (p?.unitIds.includes(unit.id)) {
				const jumlahTarif = p.unitIds.reduce(
					(s, id) => s + (units.find((u) => u.id === id)?.tarifHarian ?? 0),
					0
				);
				if (jumlahTarif > 0) total += (b.jumlah * unit.tarifHarian) / jumlahTarif;
			}
		}
	}
	return Math.round(total);
}

/** Persen balik modal (0 sampai lebih dari 100). */
export function persenBalikModal(unit: Unit, tiket: Tiket[], paket: Paket[], units: Unit[]) {
	const pendapatan = pendapatanUnit(unit, tiket, paket, units);
	return { pendapatan, persen: unit.hargaBeli > 0 ? (pendapatan / unit.hargaBeli) * 100 : 0 };
}

// ---------- Nomor ----------

export function nomorTiketBerikut(tiket: Pick<Tiket, 'nomor'>[]): string {
	const maks = tiket.reduce((m, t) => Math.max(m, Number(/^SW-(\d+)$/.exec(t.nomor)?.[1] ?? 0)), 1000);
	return `SW-${String(maks + 1).padStart(4, '0')}`;
}

export function kodeUnitBerikut(units: Pick<Unit, 'kode'>[], awalan: string): string {
	const maks = units.reduce((m, u) => {
		const x = new RegExp(`^${awalan}-(\\d+)$`).exec(u.kode);
		return x ? Math.max(m, Number(x[1])) : m;
	}, 0);
	return `${awalan}-${String(maks + 1).padStart(2, '0')}`;
}

// ---------- Ringkasan hari ini ----------

export function ringkasanHariIni(ctx: Konteks) {
	const hariIni = hariKe(ctx.sekarang);
	const nUnit = (t: Tiket) => unitIdsTiket(t, ctx.paket).length;
	const belumKembali = ctx.tiket.filter((t) => isTelat(t, ctx.sekarang, ctx.toleransiMenit));
	const jadwalHariIni = ctx.tiket.filter(
		(t) => hariKe(t.janjiBalik) === hariIni && (t.status === 'di-luar' || t.status === 'selesai')
	);
	const kembaliNanti = jadwalHariIni
		.filter((t) => t.status === 'di-luar' && !isTelat(t, ctx.sekarang, ctx.toleransiMenit))
		.sort((a, b) => ms(a.janjiBalik) - ms(b.janjiBalik));
	const sudahDiterima = jadwalHariIni.filter((t) => t.status === 'selesai');
	const keluarHariIni = ctx.tiket
		.filter((t) => t.status === 'dipesan' && hariKe(t.ambil) <= hariIni)
		.sort((a, b) => ms(a.ambil) - ms(b.ambil));
	const barangKembali = jadwalHariIni.reduce((s, t) => s + nUnit(t), 0);
	const barangBelum = belumKembali.reduce((s, t) => s + nUnit(t), 0);
	const barangDiterima = sudahDiterima.reduce((s, t) => s + nUnit(t), 0);
	return {
		belumKembali,
		kembaliNanti,
		sudahDiterima,
		keluarHariIni,
		barangKembali,
		barangBelum,
		barangDiterima
	};
}

/** Kalimat pembuka layar Hari ini, dipecah supaya bagian merah bisa diberi garis bawah. */
export function kalimatRingkasan(
	r: Pick<ReturnType<typeof ringkasanHariIni>, 'barangKembali' | 'barangBelum' | 'barangDiterima'>
) {
	if (r.barangKembali === 0 && r.barangBelum === 0)
		return { awal: 'Tidak ada barang yang kembali hari ini.', sorot: '', akhir: '' };
	if (r.barangKembali === 0)
		return {
			awal: 'Tidak ada jadwal kembali hari ini, tapi ',
			sorot: `${r.barangBelum} barang belum datang`,
			akhir: '.'
		};
	const awal = `${r.barangKembali} barang kembali hari ini, `;
	if (r.barangBelum > 0) return { awal, sorot: `${r.barangBelum} belum datang`, akhir: '.' };
	if (r.barangDiterima >= r.barangKembali) return { awal, sorot: '', akhir: 'semua sudah diterima.' };
	if (r.barangDiterima > 0) return { awal, sorot: '', akhir: `${r.barangDiterima} sudah diterima.` };
	return { awal, sorot: '', akhir: 'semua masih sesuai jadwal.' };
}

// M9: booking dari penyewa sebagai fungsi murni (RENCANA-DUA-ARAH.md bagian 5).
// Penyimpanan ada di data/, teks tampilan di tampil.ts.
import {
	barisSewa,
	cekPaket,
	cekUnit,
	hariSewa,
	nomorTiketBerikut,
	statusPermintaan,
	type Alasan,
	type Konteks,
	type Rentang
} from './aturan';
import type { DataToko, ID, ItemTiket, JenisJaminan, Pelanggan, Permintaan, Tiket, Toko } from './types';
import { iso, menitDalamHari, menitDariJam, ms } from './waktu';

/** Nomor WA dibandingkan dari angkanya saja; awalan 62 sama dengan 0. */
export const normalWa = (wa: string) => {
	const d = wa.replace(/\D/g, '');
	return d.startsWith('62') ? `0${d.slice(2)}` : d;
};
export const samaWa = (a: string, b: string) => normalWa(a) !== '' && normalWa(a) === normalWa(b);

/** Tiket milik penyewa: pelanggan toko yang nomor WA-nya sama. */
export function tiketPenyewa(wa: string, d: Pick<DataToko, 'tiket' | 'pelanggan'>): Tiket[] {
	const ids = new Set(d.pelanggan.filter((p) => samaWa(p.wa, wa)).map((p) => p.id));
	return d.tiket.filter((t) => ids.has(t.pelangganId));
}

export function kodePermintaanBerikut(p: Pick<Permintaan, 'kode'>[]): string {
	const maks = p.reduce((m, x) => Math.max(m, Number(/^BK-(\d+)$/.exec(x.kode)?.[1] ?? 0)), 0);
	return `BK-${String(maks + 1).padStart(4, '0')}`;
}

const rentangDari = (p: Pick<Permintaan, 'ambil' | 'janjiBalik'>): Rentang => ({
	mulai: ms(p.ambil),
	selesai: ms(p.janjiBalik)
});

export interface Bentrok {
	item: ItemTiket;
	alasan: Alasan;
}

/** Item yang tidak bisa dipenuhi untuk rentang booking ini (kosong artinya semua bisa). */
export function cekPermintaan(
	p: Pick<Permintaan, 'item' | 'ambil' | 'janjiBalik'> & { id?: ID },
	ctx: Konteks
): Bentrok[] {
	const rentang = rentangDari(p);
	const keranjang = {
		unitIds: p.item.flatMap((it) => (it.unitId ? [it.unitId] : [])),
		paketIds: p.item.flatMap((it) => (it.paketId ? [it.paketId] : []))
	};
	const opsi = { keranjang, kecualiPermintaanId: p.id };
	return p.item.flatMap((item) => {
		const paket = item.paketId ? ctx.paket.find((x) => x.id === item.paketId) : undefined;
		const unit = item.unitId ? ctx.units.find((x) => x.id === item.unitId) : undefined;
		const alasan: Alasan | null = paket
			? cekPaket(paket, rentang, ctx, opsi)
			: unit
				? cekUnit(unit, rentang, ctx, opsi)
				: { jenis: 'nonaktif' };
		return alasan ? [{ item, alasan }] : [];
	});
}

export type Hasil<T> = ({ ok: true } & T) | { ok: false; pesan: string; bentrok?: Bentrok[] };

export interface IsianBooking {
	akunPenyewaId: ID;
	nama: string;
	wa: string;
	item: ItemTiket[];
	ambil: number;
	janjiBalik: number;
	jaminan: JenisJaminan;
	catatan?: string;
}

const diJamBuka = (t: number, toko: Pick<Toko, 'jamBuka' | 'jamTutup'>) => {
	const m = menitDalamHari(t);
	return m >= menitDariJam(toko.jamBuka) && m <= menitDariJam(toko.jamTutup);
};

/** Booking baru dari penyewa. Ditolak kalau waktunya tidak masuk akal atau ada unit yang bentrok. */
export function buatPermintaan(
	isian: IsianBooking,
	ctx: Konteks,
	toko: Pick<Toko, 'id' | 'jamBuka' | 'jamTutup'>,
	semua: Pick<Permintaan, 'kode'>[],
	buatId: (awalan: string) => ID
): Hasil<{ permintaan: Permintaan }> {
	if (!isian.item.length) return { ok: false, pesan: 'Pilih paling tidak satu barang.' };
	if (isian.ambil <= ctx.sekarang)
		return { ok: false, pesan: 'Jam ambil sudah lewat. Pilih jam yang akan datang.' };
	if (isian.janjiBalik <= isian.ambil) return { ok: false, pesan: 'Janji balik harus sesudah jam ambil.' };
	if (!diJamBuka(isian.ambil, toko) || !diJamBuka(isian.janjiBalik, toko))
		return {
			ok: false,
			pesan: `Toko buka ${toko.jamBuka} sampai ${toko.jamTutup}. Pilih jam ambil dan janji balik di antaranya.`
		};
	const draf = { item: isian.item, ambil: iso(isian.ambil), janjiBalik: iso(isian.janjiBalik) };
	const bentrok = cekPermintaan(draf, ctx);
	if (bentrok.length)
		return {
			ok: false,
			pesan: 'Ada barang yang tidak bisa di tanggal itu. Ganti tanggal atau barangnya.',
			bentrok
		};
	return {
		ok: true,
		permintaan: {
			id: buatId('bk'),
			kode: kodePermintaanBerikut(semua),
			tokoId: toko.id,
			akunPenyewaId: isian.akunPenyewaId,
			nama: isian.nama.trim(),
			wa: isian.wa.trim(),
			...draf,
			jaminan: isian.jaminan,
			...(isian.catatan?.trim() ? { catatan: isian.catatan.trim() } : {}),
			status: 'menunggu',
			dibuatPada: iso(ctx.sekarang)
		}
	};
}

const bukanMenunggu = (p: Permintaan, sekarang: number) => {
	const s = statusPermintaan(p, sekarang);
	return s === 'menunggu'
		? null
		: `Booking ${p.kode} sudah ${s === 'kedaluwarsa' ? 'kedaluwarsa karena jam ambil lewat' : s}.`;
};

/**
 * Toko menerima booking: cek ulang ketersediaan (tanpa menghitung booking ini sendiri), cocokkan
 * pelanggan lewat nomor WA (buat baru kalau belum ada), lalu bentuk tiket berstatus dipesan.
 */
export function terimaPermintaan(
	p: Permintaan,
	d: Pick<DataToko, 'toko' | 'units' | 'paket' | 'tiket' | 'pelanggan' | 'servis'>,
	semua: Permintaan[],
	sekarang: number,
	buatId: (awalan: string) => ID
): Hasil<{ permintaan: Permintaan; tiket: Tiket; pelangganBaru?: Pelanggan }> {
	const salah = bukanMenunggu(p, sekarang);
	if (salah) return { ok: false, pesan: salah };
	const ctx: Konteks = {
		units: d.units,
		paket: d.paket,
		tiket: d.tiket,
		servis: d.servis,
		permintaan: semua,
		sekarang,
		toleransiMenit: d.toko.toleransiMenit
	};
	const bentrok = cekPermintaan(p, ctx);
	if (bentrok.length)
		return {
			ok: false,
			pesan: 'Ada barang yang sudah tidak bisa di tanggal itu. Tolak dengan alasannya.',
			bentrok
		};

	const lama = d.pelanggan.find((c) => samaWa(c.wa, p.wa));
	const pelangganBaru = lama ? undefined : { id: buatId('c'), nama: p.nama, wa: p.wa };
	const tiket: Tiket = {
		id: buatId('t'),
		nomor: nomorTiketBerikut(d.tiket),
		pelangganId: (lama ?? pelangganBaru)!.id,
		item: p.item,
		ambil: p.ambil,
		janjiBalik: p.janjiBalik,
		status: 'dipesan',
		jaminan: { jenis: p.jaminan, atasNama: p.nama },
		tagihan: barisSewa(p.item, hariSewa(p.ambil, p.janjiBalik), d.units, d.paket),
		pembayaran: [],
		permintaanId: p.id
	};
	return {
		ok: true,
		tiket,
		...(pelangganBaru ? { pelangganBaru } : {}),
		permintaan: { ...p, status: 'diterima', tiketId: tiket.id, ditanggapiPada: iso(sekarang) }
	};
}

/** Toko menolak booking. Alasan wajib supaya penyewa tahu harus bagaimana. */
export function tolakPermintaan(
	p: Permintaan,
	alasan: string,
	sekarang: number
): Hasil<{ permintaan: Permintaan }> {
	const salah = bukanMenunggu(p, sekarang);
	if (salah) return { ok: false, pesan: salah };
	if (!alasan.trim())
		return { ok: false, pesan: 'Tulis alasan penolakan supaya penyewa tahu harus memilih apa.' };
	return {
		ok: true,
		permintaan: { ...p, status: 'ditolak', alasanTolak: alasan.trim(), ditanggapiPada: iso(sekarang) }
	};
}

/** Penyewa membatalkan booking. Hanya selama masih menunggu; sesudah diterima, lewat chat toko. */
export function batalkanPermintaan(p: Permintaan, sekarang: number): Hasil<{ permintaan: Permintaan }> {
	const salah = bukanMenunggu(p, sekarang);
	if (salah) return { ok: false, pesan: salah };
	return { ok: true, permintaan: { ...p, status: 'dibatalkan', ditanggapiPada: iso(sekarang) } };
}

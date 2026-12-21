// Repositori localStorage per toko, dengan versi skema dan migrasi.
import type { Akun, AkunPenyewa, DataToko, Permintaan } from '$lib/domain/types';
import { VERSI_SKEMA } from './seed';

export type PenyimpananLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const KUNCI = {
	akun: 'sewain:akun',
	/** (M9) akun penyewa, terpisah dari akun toko */
	akunPenyewa: 'sewain:akun-penyewa',
	sesi: 'sewain:sesi',
	tema: 'sewain:tema',
	toko: (id: string) => `sewain:toko:${id}`,
	/** (M9) booking penyewa per toko. Hanya kunci ini yang ditulis tab penyewa. */
	permintaan: (tokoId: string) => `sewain:permintaan:${tokoId}`,
	/** (M9) id kabar yang sudah dilihat, untuk tanda belum dibaca */
	dilihat: (akunId: string) => `sewain:dilihat:${akunId}`
};

export class GalatSimpan extends Error {
	constructor(
		message: string,
		readonly penuh = false
	) {
		super(message);
		this.name = 'GalatSimpan';
	}
}

const isPenuh = (e: unknown) =>
	e instanceof DOMException &&
	(e.name === 'QuotaExceededError' ||
		e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
		e.code === 22 ||
		e.code === 1014);

type DataMentah = Partial<DataToko> & { versi?: number };

/** Migrasi berurutan dari versi lama ke VERSI_SKEMA. Indeks = versi asal. */
const MIGRASI: Record<number, (d: DataMentah) => DataMentah> = {
	// v0: data sebelum ada versi dan servis.
	0: (d) => ({ ...d, servis: d.servis ?? [], versi: 1 })
};

export function migrasi(mentah: DataMentah): DataToko {
	let d = { ...mentah, versi: mentah.versi ?? 0 };
	if (d.versi > VERSI_SKEMA)
		throw new GalatSimpan('Data dibuat oleh versi Sewain yang lebih baru. Muat ulang halaman.');
	while (d.versi < VERSI_SKEMA) {
		const langkah = MIGRASI[d.versi];
		if (!langkah) throw new GalatSimpan(`Tidak ada migrasi dari versi ${d.versi}.`);
		d = { ...langkah(d), versi: d.versi + 1 };
	}
	return d as DataToko;
}

export function buatRepo(s: PenyimpananLike) {
	const baca = <T>(kunci: string): T | null => {
		try {
			const v = s.getItem(kunci);
			return v ? (JSON.parse(v) as T) : null;
		} catch {
			return null;
		}
	};
	const tulis = (kunci: string, nilai: unknown) => {
		try {
			s.setItem(kunci, JSON.stringify(nilai));
		} catch (e) {
			if (isPenuh(e))
				throw new GalatSimpan(
					'Penyimpanan browser penuh. Hapus beberapa foto kondisi lama atau reset data contoh, lalu coba lagi.',
					true
				);
			throw new GalatSimpan(
				'Data gagal disimpan. Pastikan browser mengizinkan penyimpanan situs, lalu coba lagi.'
			);
		}
	};
	// Booking bisa ditulis tab lain (atau diubah lewat devtools); entri yang bentuknya rusak dilewati
	// supaya satu entri tidak merusak semua layar.
	const bentukBooking = (x: unknown): x is Permintaan => {
		const p = x as Partial<Permintaan> | null;
		return (
			!!p &&
			typeof p.id === 'string' &&
			typeof p.kode === 'string' &&
			typeof p.nama === 'string' &&
			typeof p.wa === 'string' &&
			Array.isArray(p.item) &&
			!Number.isNaN(Date.parse(String(p.ambil))) &&
			!Number.isNaN(Date.parse(String(p.janjiBalik))) &&
			!Number.isNaN(Date.parse(String(p.dibuatPada)))
		);
	};
	const muatPermintaan = (tokoId: string): Permintaan[] => {
		const d = baca<unknown>(KUNCI.permintaan(tokoId));
		return Array.isArray(d) ? d.filter(bentukBooking) : [];
	};
	const simpanPermintaan = (tokoId: string, p: Permintaan[]) => tulis(KUNCI.permintaan(tokoId), p);
	return {
		muatToko(id: string): DataToko | null {
			const d = baca<DataMentah>(KUNCI.toko(id));
			return d ? migrasi(d) : null;
		},
		simpanToko(d: DataToko) {
			tulis(KUNCI.toko(d.toko.id), d);
		},
		hapusToko(id: string) {
			s.removeItem(KUNCI.toko(id));
		},
		daftarAkun(): Akun[] {
			return baca<Akun[]>(KUNCI.akun) ?? [];
		},
		simpanAkun(akun: Akun[]) {
			tulis(KUNCI.akun, akun);
		},
		daftarAkunPenyewa(): AkunPenyewa[] {
			const d = baca<unknown>(KUNCI.akunPenyewa);
			return Array.isArray(d) ? (d as AkunPenyewa[]) : [];
		},
		simpanAkunPenyewa(akun: AkunPenyewa[]) {
			tulis(KUNCI.akunPenyewa, akun);
		},
		muatPermintaan,
		simpanPermintaan,
		/**
		 * Baca, ubah, simpan. Selalu mulai dari isi penyimpanan terbaru (bukan salinan di memori),
		 * supaya tab toko dan tab penyewa tidak saling menimpa.
		 */
		ubahPermintaan(tokoId: string, fn: (p: Permintaan[]) => void): Permintaan[] {
			const p = muatPermintaan(tokoId);
			fn(p);
			simpanPermintaan(tokoId, p);
			return p;
		},
		muatDilihat(akunId: string): Set<string> {
			const d = baca<unknown>(KUNCI.dilihat(akunId));
			return new Set(Array.isArray(d) ? d.filter((x): x is string => typeof x === 'string') : []);
		},
		/** Disimpan paling banyak 300 id terakhir supaya tidak tumbuh tanpa batas. */
		simpanDilihat(akunId: string, ids: Iterable<string>) {
			tulis(KUNCI.dilihat(akunId), [...ids].slice(-300));
		}
	};
}

export type Repo = ReturnType<typeof buatRepo>;

/** Penyimpanan cadangan di memori kalau localStorage tidak tersedia (mode privat ketat). */
export function penyimpananMemori(): PenyimpananLike {
	const m = new Map<string, string>();
	return {
		getItem: (k) => m.get(k) ?? null,
		setItem: (k, v) => void m.set(k, v),
		removeItem: (k) => void m.delete(k)
	};
}

export function penyimpananBrowser(): PenyimpananLike {
	try {
		const s = globalThis.localStorage;
		s.getItem('sewain:uji');
		try {
			s.setItem('sewain:uji', '1');
			s.removeItem('sewain:uji');
		} catch (e) {
			// Kuota penuh: data lama tetap bisa dibaca. Penulisan berikutnya akan memunculkan pesan.
			if (!isPenuh(e)) throw e;
		}
		return s;
	} catch {
		return penyimpananMemori();
	}
}

// Pilihan barang untuk tiket baru: rentang tanggal (nomor hari WIB) dan unit/paket terpilih.
import type { Keranjang, Rentang } from '$lib/domain/aturan';
import { awalHari } from '$lib/domain/waktu';

const KUNCI = 'sewain:keranjang';

interface Isi extends Keranjang {
	dari: number | null;
	sampai: number | null;
}

function baca(): Isi {
	try {
		const v = sessionStorage.getItem(KUNCI);
		if (v) return JSON.parse(v);
	} catch {
		// abaikan
	}
	return { dari: null, sampai: null, unitIds: [], paketIds: [] };
}

class KeranjangStore {
	#isi = $state<Isi>(
		typeof window === 'undefined' ? { dari: null, sampai: null, unitIds: [], paketIds: [] } : baca()
	);

	get unitIds() {
		return this.#isi.unitIds;
	}
	get paketIds() {
		return this.#isi.paketIds;
	}
	get jumlah() {
		return this.#isi.unitIds.length + this.#isi.paketIds.length;
	}
	get keranjang(): Keranjang {
		return { unitIds: this.#isi.unitIds, paketIds: this.#isi.paketIds };
	}

	/** Rentang hari; default besok sampai lusa+1 (2 hari) relatif hari ini. */
	hari(hariIni: number) {
		const dari = this.#isi.dari !== null && this.#isi.dari >= hariIni ? this.#isi.dari : hariIni + 1;
		const sampai = this.#isi.sampai !== null && this.#isi.sampai > dari ? this.#isi.sampai : dari + 2;
		return { dari, sampai };
	}

	/** Rentang cek ketersediaan katalog `[awal hari ambil, awal hari balik)`; hari ini mulai dari sekarang. */
	rentang(hariIni: number, sekarang: number): Rentang {
		const { dari, sampai } = this.hari(hariIni);
		return { mulai: dari === hariIni ? sekarang : awalHari(dari), selesai: awalHari(sampai) };
	}

	aturTanggal(dari: number, sampai: number) {
		this.#isi.dari = dari;
		this.#isi.sampai = sampai;
		this.#simpan();
	}

	togel(jenis: 'unit' | 'paket', id: string) {
		const k = jenis === 'unit' ? 'unitIds' : 'paketIds';
		this.#isi[k] = this.#isi[k].includes(id) ? this.#isi[k].filter((x) => x !== id) : [...this.#isi[k], id];
		this.#simpan();
	}

	buang(unitIds: string[], paketIds: string[]) {
		this.#isi.unitIds = this.#isi.unitIds.filter((x) => !unitIds.includes(x));
		this.#isi.paketIds = this.#isi.paketIds.filter((x) => !paketIds.includes(x));
		this.#simpan();
	}

	kosongkan() {
		this.#isi = { dari: null, sampai: null, unitIds: [], paketIds: [] };
		this.#simpan();
	}

	#simpan() {
		try {
			sessionStorage.setItem(KUNCI, JSON.stringify(this.#isi));
		} catch {
			// abaikan
		}
	}
}

export const keranjang = new KeranjangStore();

// D09: memetakan barang dan komponen ke model 3D prosedural. Murni (tanpa three.js) supaya bisa
// diuji dan dipakai komponen tanpa memuat bundel 3D.
import type { Komponen, Paket, Unit } from '$lib/domain/types';

export type JenisModel =
	| 'kamera'
	| 'kamera-retro'
	| 'lensa'
	| 'gimbal-saku'
	| 'mic-pemancar'
	| 'mic-penerima'
	| 'case-mic'
	| 'tripod'
	| 'baterai'
	| 'charger'
	| 'kartu-sd'
	| 'strap'
	| 'tas'
	| 'tas-kecil'
	| 'tutup-depan'
	| 'tutup-belakang'
	| 'hood'
	| 'kabel'
	| 'penutup-gimbal'
	| 'umum';

/** Satu benda di adegan: jenis model dan parameter bentuknya. */
export interface Benda {
	jenis: JenisModel;
	/** panjang fokus (mm) untuk lensa; menentukan panjang tabung */
	fokus?: number;
	label: string;
}

const ada = (s: string, ...kata: string[]) => kata.some((k) => s.includes(k));

/** Jenis model untuk satu unit, dari nama dan raknya. */
export function jenisUnit(u: Pick<Unit, 'nama' | 'rak'>): JenisModel {
	const n = u.nama.toLowerCase();
	if (ada(n, 'osmo', 'pocket', 'gimbal')) return 'gimbal-saku';
	if (ada(n, 'wireless', 'mic', 'clip-on', 'lavalier')) return 'mic-pemancar';
	if (ada(n, 'tripod')) return 'tripod';
	if (u.rak === 'lensa' || /\d+\s?mm/.test(n) || ada(n, 'lensa', 'lens')) return 'lensa';
	if (u.rak === 'kamera' || ada(n, 'kamera', 'camera')) {
		// Bodi bergaya rangefinder/SLR klasik dengan dial di atas.
		return ada(n, 'fuji', 'x-t', 'x-s', 'x100', 'retro', 'olympus om', 'nikon z f')
			? 'kamera-retro'
			: 'kamera';
	}
	if (u.rak === 'audio-gimbal') return ada(n, 'rode', 'saramonic', 'audio') ? 'mic-pemancar' : 'gimbal-saku';
	return 'umum';
}

/** Panjang fokus dari nama lensa ("Sigma 30mm f1.4" → 30). */
export function fokusDari(nama: string): number | undefined {
	const m = nama.match(/(\d{2,3})\s?mm/i);
	return m ? Number(m[1]) : undefined;
}

export function bendaUnit(u: Pick<Unit, 'nama' | 'rak'>): Benda {
	const jenis = jenisUnit(u);
	return { jenis, label: u.nama, ...(jenis === 'lensa' ? { fokus: fokusDari(u.nama) ?? 35 } : {}) };
}

/**
 * Jenis model untuk satu komponen. `induk` dipakai untuk komponen yang merupakan unit itu sendiri
 * ("Bodi kamera", "Lensa", "Osmo Pocket 3").
 */
export function bendaKomponen(k: Pick<Komponen, 'nama'>, induk: Pick<Unit, 'nama' | 'rak'>): Benda {
	const n = k.nama.toLowerCase();
	const jadi = (jenis: JenisModel): Benda => ({ jenis, label: k.nama });
	if (ada(n, 'bodi') || n === induk.nama.toLowerCase()) return { ...bendaUnit(induk), label: k.nama };
	if (n === 'lensa' || n.startsWith('lensa '))
		return { ...bendaUnit({ ...induk, rak: 'lensa' }), label: k.nama };
	if (ada(n, 'baterai', 'battery')) return jadi('baterai');
	if (ada(n, 'charger', 'pengisi daya')) return jadi('charger');
	if (ada(n, 'sandisk', 'kartu', ' sd', 'memori', 'gb')) return jadi('kartu-sd');
	if (ada(n, 'strap', 'tali')) return jadi('strap');
	if (ada(n, 'case')) return jadi('case-mic');
	if (ada(n, 'tas kecil', 'pouch')) return jadi('tas-kecil');
	if (ada(n, 'tas', 'bag')) return jadi('tas');
	if (ada(n, 'tutup depan', 'lens cap')) return jadi('tutup-depan');
	if (ada(n, 'tutup belakang', 'rear cap')) return jadi('tutup-belakang');
	if (ada(n, 'hood')) return jadi('hood');
	if (ada(n, 'kabel', 'cable', 'usb')) return jadi('kabel');
	if (ada(n, 'penutup', 'cover')) return jadi('penutup-gimbal');
	if (ada(n, 'pemancar', 'transmitter')) return jadi('mic-pemancar');
	if (ada(n, 'penerima', 'receiver')) return jadi('mic-penerima');
	if (ada(n, 'tripod')) return jadi('tripod');
	if (ada(n, 'osmo', 'pocket', 'gimbal')) return jadi('gimbal-saku');
	return jadi('umum');
}

/** Semua benda isi satu unit, jumlah ikut dihitung (baterai ×2 jadi dua benda). */
export function isiUnit(u: Pick<Unit, 'nama' | 'rak' | 'komponen'>): Benda[] {
	if (!u.komponen.length) return [bendaUnit(u)];
	const out = u.komponen.flatMap((k) =>
		Array.from({ length: Math.max(1, k.jumlah) }, (_, i) => {
			const b = bendaKomponen(k, u);
			return k.jumlah > 1 ? { ...b, label: `${b.label} ${i + 1}` } : b;
		})
	);
	// Komponen utama (unit itu sendiri) belum tercatat: tambahkan supaya isi tas selalu punya barangnya.
	const utama = jenisUnit(u);
	return out.some((b) => b.jenis === utama) ? out : [bendaUnit(u), ...out];
}

/** Isi paket: unit-unitnya (tanpa aksesori kecil) ditambah komponen paket. */
export function isiPaket(p: Pick<Paket, 'komponen' | 'nama'>, units: Pick<Unit, 'nama' | 'rak'>[]): Benda[] {
	const induk = { nama: p.nama, rak: 'paket' };
	return [...units.map(bendaUnit), ...(p.komponen ?? []).map((k) => bendaKomponen(k, induk))];
}

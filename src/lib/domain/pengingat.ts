// M9: pengingat dan kabar, dihitung dari data saat ini (tidak disimpan sebagai log),
// jadi tab toko dan tab penyewa selalu melihat hal yang sama (RENCANA-DUA-ARAH.md bagian 3).
import { hitungDendaTelat, isTelat, statusPermintaan, type Denda } from './aturan';
import { tiketPenyewa } from './permintaan';
import type { DataToko, ID, Permintaan, Rupiah, Tiket, Toko } from './types';
import { HARI, JAM, MENIT, ms } from './waktu';

/** Kapan pengingat mulai tampil, dihitung mundur dari jam ambil atau janji balik. */
export const AMBANG = { ambil: 24 * JAM, balikDekat: 24 * JAM, balikSegera: 2 * JAM } as const;

export type JenisPengingat = 'ambil' | 'balik-dekat' | 'balik-segera' | 'telat';

export interface Pengingat {
	jenis: JenisPengingat;
	tiket: Tiket;
	/** jam ambil (untuk "ambil") atau janji balik (lainnya) */
	tenggat: number;
	/** denda saat ini, hanya untuk "telat" */
	denda?: Denda;
	/** telat atau tinggal 2 jam: tampil menonjol */
	mendesak: boolean;
}

/** Pengingat yang berlaku untuk satu tiket saat ini, atau null kalau belum waktunya. */
export function pengingatTiket(
	t: Tiket,
	sekarang: number,
	aturan: Pick<Toko, 'dendaPerJam' | 'toleransiMenit'>,
	tarifHarian: Rupiah
): Pengingat | null {
	if (t.status === 'dipesan') {
		const tenggat = ms(t.ambil);
		return sekarang >= tenggat - AMBANG.ambil ? { jenis: 'ambil', tiket: t, tenggat, mendesak: false } : null;
	}
	if (t.status !== 'di-luar') return null;
	const tenggat = ms(t.janjiBalik);
	if (isTelat(t, sekarang, aturan.toleransiMenit))
		return {
			jenis: 'telat',
			tiket: t,
			tenggat,
			denda: hitungDendaTelat(tenggat, sekarang, aturan, tarifHarian),
			mendesak: true
		};
	if (sekarang >= tenggat - AMBANG.balikSegera)
		return { jenis: 'balik-segera', tiket: t, tenggat, mendesak: true };
	if (sekarang >= tenggat - AMBANG.balikDekat)
		return { jenis: 'balik-dekat', tiket: t, tenggat, mendesak: false };
	return null;
}

/** Sewa yang sudah selesai lebih lama dari ini tidak lagi menghasilkan kabar (cukup di riwayat). */
export const KABAR_HARI = 7;

export type JenisKabar =
	| 'booking-masuk'
	| 'booking-dibatalkan'
	| 'booking-diterima'
	| 'booking-ditolak'
	| 'diambil'
	| 'balik-segera'
	| 'telat'
	| 'selesai';

export interface Kabar {
	/** stabil antarmuat ulang, untuk key daftar */
	id: string;
	jenis: JenisKabar;
	pada: number;
	/** BK-0001 atau SW-1207 */
	kode: string;
	/** belum pernah dilihat (lebih baru dari waktu Kabar terakhir dibuka) */
	baru: boolean;
	alasan?: string;
	nama?: string;
}

/**
 * `dilihat`: waktu Kabar terakhir dibuka, atau daftar id kabar yang sudah dilihat. Daftar id dipakai di
 * aplikasi karena jam data contoh dibekukan, jadi kabar baru bisa punya waktu yang sama dengan saat dibuka.
 */
export type Dilihat = number | ReadonlySet<string>;

const susun = (k: Omit<Kabar, 'baru'>[], sekarang: number, dilihat: Dilihat): Kabar[] =>
	k
		.filter((x) => x.pada <= sekarang)
		.sort((a, b) => b.pada - a.pada)
		.map((x) => ({ ...x, baru: typeof dilihat === 'number' ? x.pada > dilihat : !dilihat.has(x.id) }));

/** Kabar untuk penyewa: tanggapan booking dan perjalanan tiket miliknya sendiri. */
export function kabarPenyewa(
	akun: { id: ID; wa: string },
	d: Pick<DataToko, 'tiket' | 'pelanggan'> & { toleransiMenit: number },
	permintaan: Permintaan[],
	sekarang: number,
	dilihat: Dilihat
): Kabar[] {
	const k: Omit<Kabar, 'baru'>[] = [];
	for (const p of permintaan) {
		if (p.akunPenyewaId !== akun.id || !p.ditanggapiPada) continue;
		if (p.status === 'diterima' || p.status === 'ditolak')
			k.push({
				id: `${p.status}:${p.kode}`,
				jenis: p.status === 'diterima' ? 'booking-diterima' : 'booking-ditolak',
				pada: ms(p.ditanggapiPada),
				kode: p.kode,
				...(p.alasanTolak ? { alasan: p.alasanTolak } : {})
			});
	}
	for (const t of tiketPenyewa(akun.wa, d)) {
		if (t.status === 'selesai' && (!t.kembaliPada || sekarang - ms(t.kembaliPada) > KABAR_HARI * HARI))
			continue;
		if (t.status === 'batal') continue;
		if (t.kondisiKeluar)
			k.push({
				id: `diambil:${t.nomor}`,
				jenis: 'diambil',
				pada: ms(t.kondisiKeluar.dicatatPada),
				kode: t.nomor
			});
		if (t.status === 'di-luar') {
			k.push({
				id: `segera:${t.nomor}`,
				jenis: 'balik-segera',
				pada: ms(t.janjiBalik) - AMBANG.balikSegera,
				kode: t.nomor
			});
			if (isTelat(t, sekarang, d.toleransiMenit))
				k.push({
					id: `telat:${t.nomor}`,
					jenis: 'telat',
					pada: ms(t.janjiBalik) + d.toleransiMenit * MENIT,
					kode: t.nomor
				});
		}
		if (t.status === 'selesai' && t.kembaliPada)
			k.push({ id: `selesai:${t.nomor}`, jenis: 'selesai', pada: ms(t.kembaliPada), kode: t.nomor });
	}
	return susun(k, sekarang, dilihat);
}

/** Kabar untuk toko: booking yang masuk dan yang dibatalkan penyewa. */
export function kabarToko(permintaan: Permintaan[], sekarang: number, dilihat: Dilihat): Kabar[] {
	const k: Omit<Kabar, 'baru'>[] = [];
	for (const p of permintaan) {
		k.push({
			id: `masuk:${p.kode}`,
			jenis: 'booking-masuk',
			pada: ms(p.dibuatPada),
			kode: p.kode,
			nama: p.nama
		});
		if (p.status === 'dibatalkan' && p.ditanggapiPada)
			k.push({
				id: `batal:${p.kode}`,
				jenis: 'booking-dibatalkan',
				pada: ms(p.ditanggapiPada),
				kode: p.kode,
				nama: p.nama
			});
	}
	return susun(k, sekarang, dilihat);
}

/** Booking yang perlu ditanggapi toko sekarang (masih menunggu dan belum kedaluwarsa), paling lama dulu. */
export const permintaanMenunggu = (permintaan: Permintaan[], sekarang: number) =>
	permintaan
		.filter((p) => statusPermintaan(p, sekarang) === 'menunggu')
		.sort((a, b) => ms(a.dibuatPada) - ms(b.dibuatPada));

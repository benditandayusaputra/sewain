import { describe, expect, it } from 'vitest';
import { kabarPenyewa, kabarToko, pengingatTiket, permintaanMenunggu } from './pengingat';
import type { Permintaan, Tiket } from './types';
import { JAM, MENIT, hariKe, iso, ms, pada } from './waktu';

const H = hariKe(Date.parse('2026-12-09T12:00:00+07:00'));
const t = (off: number, jam: string) => iso(pada(H + off, jam));
const SEKARANG = pada(H, '18.55');
const aturan = { dendaPerJam: 15_000, toleransiMenit: 15 };

const tiket = (extra: Partial<Tiket> = {}): Tiket => ({
	id: 't-1207',
	nomor: 'SW-1207',
	pelangganId: 'c-dimas',
	item: [{ unitId: 'cam-02' }],
	ambil: t(-2, '10.00'),
	janjiBalik: t(0, '16.45'),
	status: 'di-luar',
	jaminan: { jenis: 'KTP', atasNama: 'Dimas' },
	tagihan: [],
	pembayaran: [],
	kondisiKeluar: { foto: [], komponen: [], dicatatPada: t(-2, '10.05'), olehAkunId: 'a-demo' },
	...extra
});

const booking = (extra: Partial<Permintaan> = {}): Permintaan => ({
	id: 'bk-1',
	kode: 'BK-0001',
	tokoId: 't-rana',
	akunPenyewaId: 'p-rara',
	nama: 'Rara Anindita',
	wa: '081390001234',
	item: [{ unitId: 'lns-01' }],
	ambil: t(4, '10.00'),
	janjiBalik: t(5, '17.00'),
	jaminan: 'KTM',
	status: 'menunggu',
	dibuatPada: t(0, '17.30'),
	...extra
});

describe('pengingat pengembalian', () => {
	it('Dimas di sisi penyewa: telat 2 j 10 m, denda saat ini Rp 30.000, sama dengan hitungan toko', () => {
		const p = pengingatTiket(tiket(), SEKARANG, aturan, 85_000);
		expect(p).toMatchObject({
			jenis: 'telat',
			mendesak: true,
			denda: { telatMenit: 130, jam: 2, jumlah: 30_000 }
		});
	});

	it('masih dalam toleransi belum telat, tapi sudah tinggal 2 jam', () => {
		const balik = pada(H, '18.45');
		const tk = tiket({ janjiBalik: iso(balik) });
		expect(pengingatTiket(tk, balik + 15 * MENIT, aturan, 85_000)?.jenis).toBe('balik-segera');
		expect(pengingatTiket(tk, balik + 16 * MENIT, aturan, 85_000)?.jenis).toBe('telat');
	});

	it('24 jam dan 2 jam sebelum janji balik', () => {
		const balik = ms(t(2, '17.00'));
		const tk = tiket({ janjiBalik: iso(balik) });
		expect(pengingatTiket(tk, balik - 24 * JAM - 1, aturan, 85_000)).toBeNull();
		expect(pengingatTiket(tk, balik - 24 * JAM, aturan, 85_000)).toMatchObject({
			jenis: 'balik-dekat',
			mendesak: false
		});
		expect(pengingatTiket(tk, balik - 2 * JAM, aturan, 85_000)).toMatchObject({
			jenis: 'balik-segera',
			mendesak: true
		});
	});

	it('24 jam sebelum ambil untuk tiket yang baru dipesan; tiket selesai tanpa pengingat', () => {
		const ambil = ms(t(1, '10.00'));
		const tk = tiket({ status: 'dipesan', ambil: iso(ambil), kondisiKeluar: undefined });
		expect(pengingatTiket(tk, ambil - 25 * JAM, aturan, 85_000)).toBeNull();
		expect(pengingatTiket(tk, ambil - 24 * JAM, aturan, 85_000)).toMatchObject({
			jenis: 'ambil',
			tenggat: ambil
		});
		expect(pengingatTiket(tiket({ status: 'selesai' }), SEKARANG, aturan, 85_000)).toBeNull();
	});
});

describe('kabar', () => {
	const pelanggan = [
		{ id: 'c-dimas', nama: 'Dimas', wa: '081298765432' },
		{ id: 'c-bayu', nama: 'Bayu', wa: '087866554433' }
	];

	it('penyewa hanya mendapat kabar miliknya, terbaru dulu, dengan tanda belum dibaca', () => {
		const milikBayu = tiket({ id: 't-1', nomor: 'SW-1210', pelangganId: 'c-bayu' });
		const diterima = booking({
			akunPenyewaId: 'p-dimas',
			status: 'diterima',
			ditanggapiPada: t(0, '18.00')
		});
		const k = kabarPenyewa(
			{ id: 'p-dimas', wa: '+62 812 9876 5432' },
			{ tiket: [tiket(), milikBayu], pelanggan, toleransiMenit: 15 },
			[diterima, booking({ id: 'bk-2', kode: 'BK-0002', status: 'ditolak', ditanggapiPada: t(0, '18.10') })],
			SEKARANG,
			pada(H, '16.59')
		);
		expect(k.map((x) => x.jenis)).toEqual(['booking-diterima', 'telat', 'balik-segera', 'diambil']);
		expect(k.map((x) => x.baru)).toEqual([true, true, false, false]);
		expect(k.every((x) => x.kode !== 'SW-1210' && x.kode !== 'BK-0002')).toBe(true);
	});

	it('sewa yang selesai lebih dari 7 hari lalu tidak lagi menjadi kabar', () => {
		const selesai = (hari: number, nomor: string) =>
			tiket({
				nomor,
				id: nomor,
				status: 'selesai',
				kembaliPada: t(-hari, '16.00'),
				janjiBalik: t(-hari, '17.00')
			});
		const k = kabarPenyewa(
			{ id: 'p-dimas', wa: '081298765432' },
			{ tiket: [selesai(3, 'SW-1201'), selesai(30, 'SW-1150')], pelanggan, toleransiMenit: 15 },
			[],
			SEKARANG,
			0
		);
		expect(k.filter((x) => x.jenis === 'selesai').map((x) => x.kode)).toEqual(['SW-1201']);
		expect(k.some((x) => x.kode === 'SW-1150')).toBe(false);
	});

	it('tanda belum dibaca juga bisa dari daftar id (jam data contoh beku)', () => {
		const k = kabarToko([booking()], SEKARANG, new Set(['masuk:BK-0001']));
		expect(k[0].baru).toBe(false);
		expect(kabarToko([booking()], SEKARANG, new Set())[0].baru).toBe(true);
	});

	it('kabar yang waktunya belum tiba tidak tampil', () => {
		const besok = tiket({ janjiBalik: t(1, '17.00'), kondisiKeluar: undefined });
		const k = kabarPenyewa(
			{ id: 'p-dimas', wa: '081298765432' },
			{ tiket: [besok], pelanggan, toleransiMenit: 15 },
			[],
			SEKARANG,
			0
		);
		expect(k).toEqual([]);
	});

	it('toko mendapat kabar booking masuk dan yang dibatalkan penyewa', () => {
		const k = kabarToko(
			[
				booking(),
				booking({
					id: 'bk-2',
					kode: 'BK-0002',
					status: 'dibatalkan',
					dibuatPada: t(0, '12.00'),
					ditanggapiPada: t(0, '13.00')
				})
			],
			SEKARANG,
			pada(H, '12.30')
		);
		expect(k.map((x) => `${x.jenis} ${x.kode} ${x.baru}`)).toEqual([
			'booking-masuk BK-0001 true',
			'booking-dibatalkan BK-0002 true',
			'booking-masuk BK-0002 false'
		]);
	});

	it('daftar yang perlu ditanggapi toko: hanya yang menunggu dan belum kedaluwarsa, paling lama dulu', () => {
		const lewat = booking({ id: 'bk-3', kode: 'BK-0003', ambil: t(0, '10.00') });
		const lama = booking({ id: 'bk-2', kode: 'BK-0002', dibuatPada: t(-1, '09.00') });
		expect(permintaanMenunggu([booking(), lewat, lama], SEKARANG).map((p) => p.kode)).toEqual([
			'BK-0002',
			'BK-0001'
		]);
	});
});

import { describe, expect, it } from 'vitest';
import { cekUnit, cekPaket, statusPermintaan, type Konteks } from './aturan';
import {
	batalkanPermintaan,
	buatPermintaan,
	kodePermintaanBerikut,
	samaWa,
	terimaPermintaan,
	tiketPenyewa,
	tolakPermintaan,
	type IsianBooking
} from './permintaan';
import type { DataToko, Paket, Permintaan, Tiket, Unit } from './types';
import { hariKe, iso, pada } from './waktu';

const H = hariKe(Date.parse('2026-12-09T12:00:00+07:00'));
const t = (off: number, jam: string) => iso(pada(H + off, jam));
const SEKARANG = pada(H, '18.55');

const unit = (id: string, tarif: number): Unit => ({
	id,
	kode: id.toUpperCase(),
	nama: id,
	rak: 'kamera',
	tarifHarian: tarif,
	hargaBeli: 1_000_000,
	tanggalBeli: '2025-01-01',
	komponen: [],
	foto: [],
	status: 'aktif'
});
const fuji = unit('fuji', 90_000);
const rode = unit('rode', 60_000);
const osmo = unit('osmo', 120_000);
const vlog: Paket = {
	id: 'vlog',
	kode: 'PKT-01',
	nama: 'Paket Vlog',
	unitIds: ['osmo', 'rode'],
	tarifHarian: 230_000,
	foto: []
};

const booking = (extra: Partial<Permintaan> = {}): Permintaan => ({
	id: 'bk-1',
	kode: 'BK-0001',
	tokoId: 't-rana',
	akunPenyewaId: 'p-rara',
	nama: 'Rara Anindita',
	wa: '+62 813-9000-1234',
	item: [{ unitId: 'fuji' }],
	ambil: t(1, '10.00'),
	janjiBalik: t(3, '17.00'),
	jaminan: 'KTM',
	status: 'menunggu',
	dibuatPada: t(0, '17.30'),
	...extra
});

const tiket = (
	id: string,
	item: Tiket['item'],
	ambil: string,
	janji: string,
	extra: Partial<Tiket> = {}
): Tiket => ({
	id,
	nomor: `SW-${id}`,
	pelangganId: 'c-lain',
	item,
	ambil,
	janjiBalik: janji,
	status: 'dipesan',
	jaminan: { jenis: 'KTP', atasNama: 'x' },
	tagihan: [],
	pembayaran: [],
	...extra
});

const ctx = (permintaan: Permintaan[], tk: Tiket[] = []): Konteks => ({
	units: [fuji, rode, osmo],
	paket: [vlog],
	tiket: tk,
	servis: [],
	permintaan,
	sekarang: SEKARANG,
	toleransiMenit: 15
});

const toko = { id: 't-rana', jamBuka: '08.00', jamTutup: '21.00', toleransiMenit: 15, dendaPerJam: 15_000 };
const data = (tk: Tiket[] = [], pelanggan: DataToko['pelanggan'] = []) =>
	({ toko, units: [fuji, rode, osmo], paket: [vlog], tiket: tk, pelanggan, servis: [] }) as unknown as Pick<
		DataToko,
		'toko' | 'units' | 'paket' | 'tiket' | 'pelanggan' | 'servis'
	>;

let n = 0;
const buatId = (awalan: string) => `${awalan}-${++n}`;
const rentang = (a: number, jamA: string, b: number, jamB: string) => ({
	mulai: pada(H + a, jamA),
	selesai: pada(H + b, jamB)
});

describe('status booking', () => {
	it('masih menunggu saat jam ambil lewat dihitung kedaluwarsa, tidak disimpan', () => {
		const p = booking();
		expect(statusPermintaan(p, SEKARANG)).toBe('menunggu');
		expect(statusPermintaan(p, pada(H + 1, '10.00'))).toBe('kedaluwarsa');
		expect(statusPermintaan({ ...p, status: 'diterima' }, pada(H + 2, '10.00'))).toBe('diterima');
	});
});

describe('booking menahan unit', () => {
	it('booking menunggu menahan unit dan anggota paket, dengan alasan "diajukan"', () => {
		const c = ctx([booking({ item: [{ unitId: 'rode' }] })]);
		expect(cekUnit(rode, rentang(2, '10.00', 2, '12.00'), c)).toMatchObject({ jenis: 'diajukan' });
		expect(cekPaket(vlog, rentang(2, '10.00', 2, '12.00'), c)).toMatchObject({
			jenis: 'anggota',
			alasan: { jenis: 'diajukan' }
		});
		expect(cekUnit(rode, rentang(3, '17.00', 4, '10.00'), c)).toBeNull(); // [mulai, selesai)
	});

	it('booking yang ditolak, dibatalkan, atau kedaluwarsa tidak menahan', () => {
		const r = rentang(2, '10.00', 2, '12.00');
		expect(cekUnit(fuji, r, ctx([booking({ status: 'ditolak' })]))).toBeNull();
		expect(cekUnit(fuji, r, ctx([booking({ status: 'dibatalkan' })]))).toBeNull();
		expect(cekUnit(fuji, r, { ...ctx([booking()]), sekarang: pada(H + 1, '10.00') })).toBeNull();
	});

	it('tiket yang bentrok lebih penting daripada booking', () => {
		const tk = tiket('1', [{ unitId: 'fuji' }], t(2, '09.00'), t(2, '20.00'));
		expect(cekUnit(fuji, rentang(2, '10.00', 2, '12.00'), ctx([booking()], [tk]))).toMatchObject({
			jenis: 'tiket'
		});
	});
});

describe('buat booking (penyewa)', () => {
	const isian = (extra: Partial<IsianBooking> = {}): IsianBooking => ({
		akunPenyewaId: 'p-dimas',
		nama: 'Dimas',
		wa: '081298765432',
		item: [{ unitId: 'fuji' }],
		ambil: pada(H + 5, '10.00'),
		janjiBalik: pada(H + 6, '17.00'),
		jaminan: 'KTP',
		...extra
	});

	it('booking baru mendapat kode berikutnya dan status menunggu', () => {
		const h = buatPermintaan(isian(), ctx([booking()]), toko, [booking()], buatId);
		expect(h.ok && h.permintaan).toMatchObject({ kode: 'BK-0002', status: 'menunggu', tokoId: 't-rana' });
	});

	it('waktu yang lewat, terbalik, atau di luar jam buka ditolak dengan cara memperbaikinya', () => {
		const c = ctx([]);
		expect(buatPermintaan(isian({ ambil: SEKARANG - 1 }), c, toko, [], buatId)).toMatchObject({ ok: false });
		expect(buatPermintaan(isian({ janjiBalik: pada(H + 5, '09.00') }), c, toko, [], buatId)).toMatchObject({
			ok: false,
			pesan: 'Janji balik harus sesudah jam ambil.'
		});
		const malam = buatPermintaan(isian({ janjiBalik: pada(H + 6, '22.00') }), c, toko, [], buatId);
		expect(malam.ok ? '' : malam.pesan).toContain('08.00 sampai 21.00');
		expect(buatPermintaan(isian({ item: [] }), c, toko, [], buatId)).toMatchObject({ ok: false });
	});

	it('unit yang sedang diajukan penyewa lain tidak bisa dibooking lagi', () => {
		const lain = booking({ ambil: t(5, '09.00'), janjiBalik: t(5, '20.00') });
		const h = buatPermintaan(isian(), ctx([lain]), toko, [lain], buatId);
		expect(h.ok).toBe(false);
		expect(!h.ok && h.bentrok?.[0].alasan.jenis).toBe('diajukan');
	});
});

describe('toko menanggapi booking', () => {
	it('diterima menjadi tiket dipesan dengan nomor SW berikutnya, pelanggan dicocokkan lewat WA', () => {
		const lama = [{ id: 'c-rara', nama: 'Rara', wa: '081390001234' }];
		const h = terimaPermintaan(
			booking(),
			data([tiket('1217', [], t(-3, '10.00'), t(-2, '10.00'), { nomor: 'SW-1217' })], lama),
			[booking()],
			SEKARANG,
			buatId
		);
		expect(h.ok).toBe(true);
		if (!h.ok) return;
		expect(h.tiket).toMatchObject({
			nomor: 'SW-1218',
			pelangganId: 'c-rara',
			status: 'dipesan',
			permintaanId: 'bk-1',
			jaminan: { jenis: 'KTM', atasNama: 'Rara Anindita' }
		});
		expect(h.tiket.tagihan).toEqual([
			{ jenis: 'sewa', label: 'Sewa 2 hari × 90.000', jumlah: 180_000, ref: 'fuji' }
		]);
		expect(h.pelangganBaru).toBeUndefined();
		expect(h.permintaan).toMatchObject({ status: 'diterima', tiketId: h.tiket.id });
	});

	it('penyewa yang belum pernah menyewa dibuatkan pelanggan baru', () => {
		const h = terimaPermintaan(booking(), data(), [booking()], SEKARANG, buatId);
		expect(h.ok && h.pelangganBaru).toMatchObject({ nama: 'Rara Anindita', wa: '+62 813-9000-1234' });
	});

	it('kalau unitnya keburu terpakai, booking tidak bisa diterima dan alasannya disebut', () => {
		const tk = tiket('1', [{ unitId: 'fuji' }], t(2, '09.00'), t(2, '20.00'));
		const h = terimaPermintaan(booking(), data([tk]), [booking()], SEKARANG, buatId);
		expect(h.ok).toBe(false);
		expect(!h.ok && h.bentrok?.[0].alasan.jenis).toBe('tiket');
	});

	it('booking yang kedaluwarsa atau sudah ditanggapi tidak bisa diterima lagi', () => {
		expect(terimaPermintaan(booking(), data(), [], pada(H + 1, '10.00'), buatId)).toMatchObject({
			ok: false
		});
		expect(terimaPermintaan(booking({ status: 'ditolak' }), data(), [], SEKARANG, buatId)).toMatchObject({
			ok: false
		});
	});

	it('menolak wajib dengan alasan', () => {
		expect(tolakPermintaan(booking(), '  ', SEKARANG)).toMatchObject({ ok: false });
		const h = tolakPermintaan(booking(), 'Unit sedang servis', SEKARANG);
		expect(h.ok && h.permintaan).toMatchObject({ status: 'ditolak', alasanTolak: 'Unit sedang servis' });
	});

	it('penyewa hanya bisa membatalkan selama masih menunggu', () => {
		expect(batalkanPermintaan(booking(), SEKARANG)).toMatchObject({
			ok: true,
			permintaan: { status: 'dibatalkan' }
		});
		expect(batalkanPermintaan(booking({ status: 'diterima' }), SEKARANG)).toMatchObject({ ok: false });
	});
});

describe('identitas penyewa', () => {
	it('nomor WA dibandingkan dari angkanya, 62 sama dengan 0', () => {
		expect(samaWa('+62 812-9876-5432', '081298765432')).toBe(true);
		expect(samaWa('6281298765432', '0812 9876 5432')).toBe(true);
		expect(samaWa('', '')).toBe(false);
	});

	it('penyewa hanya melihat tiket miliknya', () => {
		const d = {
			pelanggan: [
				{ id: 'c-dimas', nama: 'Dimas', wa: '081298765432' },
				{ id: 'c-bayu', nama: 'Bayu', wa: '087866554433' }
			],
			tiket: [
				tiket('1', [], t(0, '10.00'), t(1, '10.00'), { pelangganId: 'c-dimas' }),
				tiket('2', [], t(0, '10.00'), t(1, '10.00'), { pelangganId: 'c-bayu' })
			]
		};
		expect(tiketPenyewa('+6281298765432', d).map((x) => x.id)).toEqual(['1']);
	});

	it('kode booking berurutan', () => {
		expect(kodePermintaanBerikut([])).toBe('BK-0001');
		expect(kodePermintaanBerikut([{ kode: 'BK-0009' }, { kode: 'BK-0002' }])).toBe('BK-0010');
	});
});

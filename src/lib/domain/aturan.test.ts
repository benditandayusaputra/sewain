import { describe, expect, it } from 'vitest';
import {
	barisDenda,
	beririsan,
	cekPaket,
	cekUnit,
	hariSewa,
	hitungDendaTelat,
	hitungGantiKomponen,
	hitungTagihan,
	isPaketTersedia,
	isUnitTersedia,
	kalimatRingkasan,
	kodeUnitBerikut,
	nomorTiketBerikut,
	pendapatanUnit,
	persenBalikModal,
	ringkasanHariIni,
	statusTiket,
	type Konteks
} from './aturan';
import type { Paket, Tiket, Unit } from './types';
import { JAM, MENIT, hariKe, iso, pada } from './waktu';

const H = hariKe(Date.parse('2026-12-09T12:00:00+07:00'));
const t = (off: number, jam: string) => iso(pada(H + off, jam));
const SEKARANG = pada(H, '18.55');
const aturan = { dendaPerJam: 15_000, toleransiMenit: 15 };

const unit = (id: string, tarif: number, extra: Partial<Unit> = {}): Unit => ({
	id,
	kode: id.toUpperCase(),
	nama: id,
	rak: 'kamera',
	tarifHarian: tarif,
	hargaBeli: 1_000_000,
	tanggalBeli: '2025-01-01',
	komponen: [],
	foto: [],
	status: 'aktif',
	...extra
});

const tiket = (
	id: string,
	item: Tiket['item'],
	ambil: string,
	janji: string,
	status: Tiket['status'],
	extra: Partial<Tiket> = {}
): Tiket => ({
	id,
	nomor: `SW-${id}`,
	pelangganId: 'c',
	item,
	ambil,
	janjiBalik: janji,
	status,
	jaminan: { jenis: 'KTP', atasNama: 'x' },
	tagihan: [],
	pembayaran: [],
	...extra
});

const osmo = unit('osmo', 120_000);
const rode = unit('rode', 60_000);
const cam = unit('cam', 85_000);
const vlog: Paket = {
	id: 'vlog',
	kode: 'PKT-01',
	nama: 'Paket Vlog',
	unitIds: ['osmo', 'rode'],
	tarifHarian: 230_000,
	foto: []
};

const ctx = (tk: Tiket[], extra: Partial<Konteks> = {}): Konteks => ({
	units: [osmo, rode, cam],
	paket: [vlog],
	tiket: tk,
	servis: [],
	sekarang: SEKARANG,
	toleransiMenit: 15,
	...extra
});

describe('rentang [mulai, selesai)', () => {
	it('bersinggungan di batas tidak dianggap beririsan', () => {
		expect(beririsan({ mulai: 0, selesai: 10 }, { mulai: 10, selesai: 20 })).toBe(false);
		expect(beririsan({ mulai: 0, selesai: 11 }, { mulai: 10, selesai: 20 })).toBe(true);
	});
	it('unit bisa disewa tepat saat tiket sebelumnya selesai', () => {
		const tk = tiket('1', [{ unitId: 'cam' }], t(1, '10.00'), t(3, '10.00'), 'dipesan');
		const c = ctx([tk]);
		expect(isUnitTersedia(cam, { mulai: pada(H + 3, '10.00'), selesai: pada(H + 4, '10.00') }, c)).toBe(true);
		expect(isUnitTersedia(cam, { mulai: pada(H + 2, '10.00'), selesai: pada(H + 3, '10.00') }, c)).toBe(
			false
		);
		expect(isUnitTersedia(cam, { mulai: pada(H, '10.00'), selesai: pada(H + 1, '10.00') }, c)).toBe(true);
	});
});

describe('status dan ketersediaan', () => {
	it('telat dihitung setelah toleransi, tidak disimpan', () => {
		const tk = tiket('1', [{ unitId: 'cam' }], t(-2, '10.02'), t(0, '18.40'), 'di-luar');
		expect(statusTiket(tk, SEKARANG, 15)).toBe('di-luar'); // lewat 15 menit pas, masih toleransi
		expect(statusTiket(tk, SEKARANG + MENIT, 15)).toBe('telat');
		expect(statusTiket({ ...tk, status: 'selesai' }, SEKARANG + JAM, 15)).toBe('selesai');
	});
	it('unit telat tidak tersedia sampai diterima', () => {
		const tk = tiket('1', [{ unitId: 'cam' }], t(-2, '10.02'), t(0, '16.45'), 'di-luar');
		const a = cekUnit(cam, { mulai: pada(H + 5, '10.00'), selesai: pada(H + 6, '10.00') }, ctx([tk]));
		expect(a).toMatchObject({ jenis: 'tiket', telat: true });
	});
	it('tiket batal dan selesai tidak menahan unit', () => {
		const r = { mulai: pada(H + 1, '10.00'), selesai: pada(H + 2, '10.00') };
		for (const s of ['batal', 'selesai'] as const)
			expect(
				isUnitTersedia(cam, r, ctx([tiket('1', [{ unitId: 'cam' }], t(0, '10.00'), t(3, '10.00'), s)]))
			).toBe(true);
	});
	it('servis dan status nonaktif membuat unit tidak tersedia', () => {
		const r = { mulai: pada(H + 1, '10.00'), selesai: pada(H + 2, '10.00') };
		const c = ctx([], {
			servis: [{ id: 's', unitId: 'cam', mulai: t(1, '09.00'), selesai: t(2, '09.00'), catatan: 'sensor' }]
		});
		expect(cekUnit(cam, r, c)).toMatchObject({ jenis: 'servis' });
		expect(cekUnit({ ...cam, status: 'nonaktif' }, r, ctx([]))).toEqual({ jenis: 'nonaktif' });
	});
	it('unit yang ada di paket dalam keranjang tidak bisa dipilih terpisah', () => {
		const r = { mulai: pada(H + 1, '10.00'), selesai: pada(H + 2, '10.00') };
		expect(cekUnit(rode, r, ctx([]), { keranjang: { unitIds: [], paketIds: ['vlog'] } })).toMatchObject({
			jenis: 'di-paket'
		});
	});
});

describe('paket sadar unit', () => {
	const r = { mulai: pada(H + 1, '00.00'), selesai: pada(H + 3, '00.00') };
	it('tersedia kalau semua anggota tersedia', () => {
		expect(isPaketTersedia(vlog, r, ctx([]))).toBe(true);
	});
	it('bentrok dengan keranjang: Rode sudah dipilih terpisah', () => {
		expect(cekPaket(vlog, r, ctx([]), { keranjang: { unitIds: ['rode'], paketIds: [] } })).toMatchObject({
			jenis: 'dipilih-terpisah',
			unit: { id: 'rode' }
		});
	});
	it('anggota sedang keluar membuat paket tidak tersedia', () => {
		const tk = tiket('1', [{ unitId: 'osmo' }], t(1, '10.00'), t(2, '10.00'), 'dipesan');
		expect(cekPaket(vlog, r, ctx([tk]))).toMatchObject({ jenis: 'anggota', unit: { id: 'osmo' } });
	});
	it('paket yang dipesan menahan unit anggotanya', () => {
		const tk = tiket('1', [{ paketId: 'vlog' }], t(1, '10.00'), t(2, '17.00'), 'dipesan');
		expect(isUnitTersedia(rode, r, ctx([tk]))).toBe(false);
		expect(isUnitTersedia(cam, r, ctx([tk]))).toBe(true);
	});
});

describe('hari sewa', () => {
	it('selisih tanggal kalender, minimal 1', () => {
		expect(hariSewa(t(-2, '10.02'), t(0, '16.45'))).toBe(2); // ambil 7, balik 9
		expect(hariSewa(t(1, '08.00'), t(3, '20.00'))).toBe(2); // 10 sampai 12
		expect(hariSewa(t(0, '09.00'), t(0, '20.00'))).toBe(1);
		expect(hariSewa(t(0, '23.30'), t(1, '00.30'))).toBe(1); // zona Jakarta, bukan UTC
	});
});

describe('denda telat', () => {
	const janji = t(0, '16.45');
	it('kasus Dimas: 2 jam 10 menit = 2 jam = Rp 30.000', () => {
		const d = hitungDendaTelat(janji, t(0, '18.55'), aturan, 85_000);
		expect(d).toEqual({ telatMenit: 130, jam: 2, hariTambahan: 0, jumlah: 30_000 });
		expect(barisDenda(d, aturan, 85_000)).toEqual({
			jenis: 'telat',
			label: 'Telat 2 jam × 15.000',
			jumlah: 30_000
		});
	});
	it('toleransi 15 menit tidak didenda, lewat sedikit dan kurang sejam juga nol', () => {
		expect(hitungDendaTelat(janji, t(0, '17.00'), aturan, 85_000).jumlah).toBe(0);
		expect(hitungDendaTelat(janji, t(0, '17.01'), aturan, 85_000)).toMatchObject({ jam: 0, jumlah: 0 });
		expect(hitungDendaTelat(janji, t(0, '17.45'), aturan, 85_000)).toMatchObject({ jam: 1, jumlah: 15_000 });
		expect(hitungDendaTelat(janji, t(0, '15.00'), aturan, 85_000)).toMatchObject({
			telatMenit: 0,
			jumlah: 0
		});
	});
	it('telat lebih dari 12 jam dihitung 1 hari sewa tambahan', () => {
		expect(hitungDendaTelat(janji, t(1, '04.45'), aturan, 85_000)).toMatchObject({
			jam: 12,
			jumlah: 180_000
		});
		const d = hitungDendaTelat(janji, t(1, '04.46'), aturan, 85_000);
		expect(d).toMatchObject({ hariTambahan: 1, jumlah: 85_000 });
		expect(hitungDendaTelat(janji, t(2, '10.00'), aturan, 85_000)).toMatchObject({
			hariTambahan: 2,
			jumlah: 170_000
		});
		expect(barisDenda(d, aturan, 85_000)?.label).toBe('Telat lebih dari 12 jam, 1 hari × 85.000');
	});
	it('tarif denda bisa diubah per toko', () => {
		expect(
			hitungDendaTelat(janji, t(0, '19.50'), { dendaPerJam: 20_000, toleransiMenit: 30 }, 85_000).jumlah
		).toBe(60_000);
	});
});

describe('ganti komponen dan tagihan', () => {
	const komponen = [
		{ id: 'bodi', nama: 'Bodi kamera', jumlah: 1, hargaGanti: 9_000_000 },
		{ id: 'bat', nama: 'Baterai NP-FW50', jumlah: 2, hargaGanti: 75_000 },
		{ id: 'strap', nama: 'Strap', jumlah: 1, hargaGanti: 60_000 }
	];
	it('komponen kurang jadi baris tagihan, yang tidak dicek dianggap tidak ada', () => {
		const b = hitungGantiKomponen(komponen, [
			{ komponenId: 'bodi', jumlahAda: 1 },
			{ komponenId: 'bat', jumlahAda: 1 }
		]);
		expect(b).toEqual([
			{ jenis: 'ganti', label: 'Baterai NP-FW50 ×1', jumlah: 75_000 },
			{ jenis: 'ganti', label: 'Strap ×1', jumlah: 60_000 }
		]);
	});
	it('jumlah lebih dari seharusnya tidak membuat tagihan negatif', () => {
		expect(
			hitungGantiKomponen(
				komponen,
				komponen.map((k) => ({ komponenId: k.id, jumlahAda: 5 }))
			)
		).toEqual([]);
	});
	it('kasus Dimas: Rp 30.000 + Rp 75.000 = Rp 105.000 tambah bayar', () => {
		const baris = [
			{ jenis: 'sewa' as const, label: 'Sewa 2 hari × 85.000', jumlah: 170_000 },
			{ jenis: 'telat' as const, label: 'Telat 2 jam × 15.000', jumlah: 30_000 },
			...hitungGantiKomponen(komponen.slice(0, 2), [
				{ komponenId: 'bodi', jumlahAda: 1 },
				{ komponenId: 'bat', jumlahAda: 1 }
			])
		];
		const r = hitungTagihan(baris, [{ jumlah: 170_000 }]);
		expect(r).toEqual({ total: 275_000, dibayar: 170_000, sisa: 105_000, status: 'DP' });
		expect(hitungTagihan(baris, [{ jumlah: 170_000 }, { jumlah: 105_000 }]).status).toBe('lunas');
		expect(hitungTagihan(baris, []).status).toBe('belum bayar');
	});
});

describe('balik modal', () => {
	it('pendapatan paket dibagi sebanding tarif harian', () => {
		const tk = tiket('1', [{ paketId: 'vlog' }], t(-3, '10.00'), t(-2, '17.00'), 'selesai', {
			tagihan: [{ jenis: 'sewa', label: '', jumlah: 230_000, ref: 'vlog' }]
		});
		expect(pendapatanUnit(osmo, [tk], [vlog], [osmo, rode])).toBe(153_333);
		expect(pendapatanUnit(rode, [tk], [vlog], [osmo, rode])).toBe(76_667);
	});
	it('hanya tiket yang sudah berjalan, dan hanya baris sewa', () => {
		const baris = (ref: string) => [
			{ jenis: 'sewa' as const, label: '', jumlah: 170_000, ref },
			{ jenis: 'telat' as const, label: '', jumlah: 30_000 }
		];
		const tk = [
			tiket('1', [{ unitId: 'cam' }], t(-2, '10.00'), t(0, '10.00'), 'di-luar', { tagihan: baris('cam') }),
			tiket('2', [{ unitId: 'cam' }], t(3, '10.00'), t(5, '10.00'), 'dipesan', { tagihan: baris('cam') }),
			tiket('3', [{ unitId: 'cam' }], t(-9, '10.00'), t(-7, '10.00'), 'batal', { tagihan: baris('cam') })
		];
		expect(persenBalikModal({ ...cam, hargaBeli: 340_000 }, tk, [], [cam])).toEqual({
			pendapatan: 170_000,
			persen: 50
		});
	});
});

describe('nomor', () => {
	it('SW- diikuti 4 angka berurutan', () => {
		expect(nomorTiketBerikut([])).toBe('SW-1001');
		expect(nomorTiketBerikut([{ nomor: 'SW-1207' }, { nomor: 'SW-1217' }, { nomor: 'lain' }])).toBe(
			'SW-1218'
		);
		expect(kodeUnitBerikut([{ kode: 'CAM-01' }, { kode: 'CAM-04' }, { kode: 'LNS-01' }], 'CAM')).toBe(
			'CAM-05'
		);
	});
});

describe('ringkasan hari ini', () => {
	it('menghitung barang kembali dan yang belum datang', () => {
		const tk = [
			tiket('a', [{ unitId: 'cam' }], t(-2, '10.02'), t(0, '16.45'), 'di-luar'),
			tiket('b', [{ unitId: 'osmo' }], t(-1, '10.00'), t(0, '20.15'), 'di-luar'),
			tiket('c', [{ unitId: 'rode' }], t(0, '19.00'), t(2, '10.00'), 'dipesan')
		];
		const r = ringkasanHariIni(ctx(tk));
		expect(r.barangKembali).toBe(2);
		expect(r.barangBelum).toBe(1);
		expect(r.kembaliNanti.map((x) => x.id)).toEqual(['b']);
		expect(r.keluarHariIni.map((x) => x.id)).toEqual(['c']);
		expect(kalimatRingkasan(r)).toEqual({
			awal: '2 barang kembali hari ini, ',
			sorot: '1 belum datang',
			akhir: '.'
		});
	});
	it('kalimat saat tidak ada jadwal atau semua sudah diterima', () => {
		expect(kalimatRingkasan({ barangKembali: 0, barangBelum: 0, barangDiterima: 0 }).awal).toBe(
			'Tidak ada barang yang kembali hari ini.'
		);
		expect(kalimatRingkasan({ barangKembali: 3, barangBelum: 0, barangDiterima: 3 }).akhir).toBe(
			'semua sudah diterima.'
		);
		expect(kalimatRingkasan({ barangKembali: 0, barangBelum: 1, barangDiterima: 0 }).sorot).toBe(
			'1 barang belum datang'
		);
	});
});

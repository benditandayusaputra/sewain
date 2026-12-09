import { describe, expect, it } from 'vitest';
import { JAM, MENIT, HARI } from './domain/waktu';
import {
	durasi,
	jam,
	rentangTanggal,
	ribu,
	rupiah,
	tanggal,
	tanggalPanjang,
	tanggalSingkat,
	tautanWa,
	tglAngka
} from './format';

const rabu = Date.parse('2026-12-09T16:45:00+07:00');

describe('format id-ID, Asia/Jakarta', () => {
	it('rupiah dan ribuan', () => {
		expect(rupiah(105_000)).toBe('Rp 105.000');
		expect(rupiah(0)).toBe('Rp 0');
		expect(rupiah(-10_000)).toBe('−Rp 10.000');
		expect(ribu(90_000)).toBe('90rb');
		expect(ribu(1_250)).toBe('1.250');
	});
	it('jam dan tanggal', () => {
		expect(jam(rabu)).toBe('16.45');
		expect(jam('2026-12-09T23:05:00Z')).toBe('06.05'); // sudah 10 Des di Jakarta
		expect(tanggal(rabu)).toBe('Rab, 9 Des');
		expect(tanggalSingkat(Date.parse('2026-12-12T09:00:00+07:00'))).toBe('Sab 12');
		expect(tanggalPanjang(rabu)).toBe('Rabu, 9 Desember 2026');
		expect(tglAngka(Date.parse('2026-12-07T10:02:00+07:00'))).toBe('7/12');
		expect(rentangTanggal(rabu, Date.parse('2026-12-18T10:00:00+07:00'))).toBe('9 sampai 18 Desember');
		expect(
			rentangTanggal(Date.parse('2026-12-28T10:00:00+07:00'), Date.parse('2027-01-06T10:00:00+07:00'))
		).toBe('28 Desember sampai 6 Januari');
	});
	it('durasi', () => {
		expect(durasi(2 * JAM + 10 * MENIT)).toBe('2 jam 10 menit');
		expect(durasi(45 * MENIT)).toBe('45 menit');
		expect(durasi(3 * JAM)).toBe('3 jam');
		expect(durasi(HARI + 3 * JAM)).toBe('1 hari 3 jam');
	});
	it('tautan wa.me', () => {
		expect(tautanWa('0812-9876 5432', 'Halo Dimas')).toBe('https://wa.me/6281298765432?text=Halo%20Dimas');
	});
});

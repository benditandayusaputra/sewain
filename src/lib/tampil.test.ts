import { describe, expect, it } from 'vitest';
import type { Alasan } from './domain/aturan';
import type { Paket, Permintaan, Tiket, Unit } from './domain/types';
import { teksAlasanPenyewa, teksKabar } from './tampil';

const tiket = {
	id: 't',
	nomor: 'SW-1213',
	pelangganId: 'c-bayu',
	ambil: '2026-12-10T03:00:00Z',
	janjiBalik: '2026-12-11T10:00:00Z'
} as Tiket;
const unit = { id: 'rode', nama: 'Rode Wireless GO', namaPendek: 'Rode Wireless GO' } as Unit;

describe('alasan tidak tersedia untuk penyewa', () => {
	it('tidak pernah menyebut penyewa lain', () => {
		const semua: Alasan[] = [
			{ jenis: 'tiket', tiket, telat: false },
			{ jenis: 'tiket', tiket, telat: true },
			{
				jenis: 'diajukan',
				permintaan: { nama: 'Bayu', ambil: tiket.ambil, janjiBalik: tiket.janjiBalik } as Permintaan
			},
			{ jenis: 'anggota', unit, alasan: { jenis: 'tiket', tiket, telat: false } }
		];
		for (const a of semua) expect(teksAlasanPenyewa(a)).not.toMatch(/Bayu/);
		expect(teksAlasanPenyewa(semua[0])).toBe('Sudah dipesan s.d. Jum 11');
		expect(teksAlasanPenyewa(semua[1])).toBe('Belum kembali dari penyewa sebelumnya');
		expect(teksAlasanPenyewa(semua[3])).toBe('Rode: sudah dipesan s.d. Jum 11');
	});

	it('pilihan sendiri disapa dengan "kamu"', () => {
		expect(teksAlasanPenyewa({ jenis: 'di-paket', paket: { nama: 'Paket Vlog' } as Paket })).toBe(
			'Sudah masuk Paket Vlog yang kamu pilih'
		);
	});
});

describe('teks kabar', () => {
	it('satu kalimat per kabar, alasan tolak tanpa titik ganda', () => {
		const k = { id: 'x', pada: 0, baru: true };
		expect(teksKabar({ ...k, jenis: 'booking-masuk', kode: 'BK-0002', nama: 'Dimas' })).toBe(
			'Booking baru dari Dimas (BK-0002).'
		);
		expect(
			teksKabar({ ...k, jenis: 'booking-ditolak', kode: 'BK-0002', alasan: 'Unit sedang servis.' })
		).toBe('Booking BK-0002 ditolak: Unit sedang servis.');
		expect(teksKabar({ ...k, jenis: 'selesai', kode: 'SW-1207' })).toBe(
			'SW-1207 selesai. Terima kasih sudah menyewa.'
		);
	});
});

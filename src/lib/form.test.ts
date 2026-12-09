import { describe, expect, it } from 'vitest';
import { cekJam, cekLogin, cekRupiah, cekSandiBaru, cekTelepon, cekWa, keAngka } from './form';

describe('validasi form', () => {
	it('nomor WA: pesan desain untuk nomor pendek', () => {
		expect(cekWa('812 3456')).toBe('Awali dengan 08 atau +62, minimal 10 angka.');
		expect(cekWa('0812 3456 7890')).toBeNull();
		expect(cekWa('+62 812-3456-7890')).toBeNull();
		expect(cekWa('')).toMatch(/contoh 0812/);
		expect(cekWa('08abc12345')).toMatch(/hanya berisi angka/);
	});
	it('login boleh email atau WA', () => {
		expect(cekLogin('demo@ranakamera.id')).toBeNull();
		expect(cekLogin('demo@toko')).toMatch(/Contoh/);
		expect(cekLogin('081234567890')).toBeNull();
		expect(cekLogin(' ')).toMatch(/email atau nomor WA/);
	});
	it('telepon kantor diterima', () => {
		expect(cekTelepon('021 5366 7788')).toBeNull();
	});
	it('kata sandi baru', () => {
		expect(cekSandiBaru('abc')).toMatch(/kurang 5/);
		expect(cekSandiBaru('abcdefgh')).toMatch(/Campur/);
		expect(cekSandiBaru('ranakamera24')).toBeNull();
	});
	it('jam dan rupiah', () => {
		expect(cekJam('08.00', 'Jam buka')).toBeNull();
		expect(cekJam('8:30', 'Jam buka')).toBeNull();
		expect(cekJam('25.00', 'Jam buka')).toMatch(/antara/);
		expect(cekJam('pagi', 'Jam buka')).toMatch(/seperti 08.00/);
		expect(cekRupiah('15.000', 'Denda per jam', { min: 0 })).toBeNull();
		expect(cekRupiah('', 'Denda per jam')).toMatch(/contoh 15000/);
		expect(keAngka('Rp 15.000')).toBe(15_000);
	});
});

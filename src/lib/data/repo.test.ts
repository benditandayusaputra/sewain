import { describe, expect, it } from 'vitest';
import { GalatSimpan, buatRepo, migrasi, penyimpananBrowser, penyimpananMemori } from './repo';
import { VERSI_SKEMA, buatDataContoh } from './seed';

describe('repositori localStorage', () => {
	it('menyimpan dan memuat ulang data toko', () => {
		const s = penyimpananMemori();
		const { data } = buatDataContoh(Date.parse('2026-12-09T10:00:00+07:00'));
		buatRepo(s).simpanToko(data);
		expect(buatRepo(s).muatToko(data.toko.id)).toEqual(data);
	});
	it('migrasi data tanpa versi ke versi sekarang', () => {
		const { data } = buatDataContoh();
		const lama = { ...data, versi: undefined, servis: undefined } as unknown as Parameters<typeof migrasi>[0];
		const baru = migrasi(lama);
		expect(baru.versi).toBe(VERSI_SKEMA);
		expect(baru.servis).toEqual([]);
	});
	it('menolak data dari versi lebih baru', () => {
		expect(() => migrasi({ versi: VERSI_SKEMA + 1 })).toThrow(GalatSimpan);
	});
	it('kuota penuh menjadi pesan yang menyebut cara memperbaiki', () => {
		const penuh = {
			...penyimpananMemori(),
			setItem() {
				throw new DOMException('penuh', 'QuotaExceededError');
			}
		};
		const { data } = buatDataContoh();
		try {
			buatRepo(penuh).simpanToko(data);
			expect.unreachable();
		} catch (e) {
			expect(e).toBeInstanceOf(GalatSimpan);
			expect((e as GalatSimpan).penuh).toBe(true);
			expect((e as Error).message).toMatch(/penuh.*reset data contoh/);
		}
	});
	it('data rusak dianggap tidak ada, bukan crash', () => {
		const s = penyimpananMemori();
		s.setItem('sewain:toko:x', '{rusak');
		expect(buatRepo(s).muatToko('x')).toBeNull();
	});
	it('kuota penuh saat aplikasi dibuka tetap memakai data lama (tidak keluar sendiri)', () => {
		const asli = penyimpananMemori();
		asli.setItem('sewain:sesi', 'a-demo');
		const penuh = {
			...asli,
			setItem() {
				throw new DOMException('penuh', 'QuotaExceededError');
			}
		};
		const lama = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
		Object.defineProperty(globalThis, 'localStorage', { value: penuh, configurable: true });
		try {
			expect(penyimpananBrowser().getItem('sewain:sesi')).toBe('a-demo');
		} finally {
			if (lama) Object.defineProperty(globalThis, 'localStorage', lama);
			else delete (globalThis as { localStorage?: unknown }).localStorage;
		}
	});
});

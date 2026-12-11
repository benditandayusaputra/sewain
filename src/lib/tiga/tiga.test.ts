import { describe, expect, it } from 'vitest';
import { buatDataContoh } from '$lib/data/seed';
import { bendaKomponen, fokusDari, isiPaket, isiUnit, jenisUnit } from './jenis';
import { tataKnolling, type Tapak } from './tata';

describe('jenis model 3D', () => {
	it('memetakan unit contoh ke model yang cocok', () => {
		expect(jenisUnit({ nama: 'Sony A6400 #1', rak: 'kamera' })).toBe('kamera');
		expect(jenisUnit({ nama: 'Fujifilm X-T30 #2', rak: 'kamera' })).toBe('kamera-retro');
		expect(jenisUnit({ nama: 'Sigma 30mm f1.4', rak: 'lensa' })).toBe('lensa');
		expect(jenisUnit({ nama: 'DJI Osmo Pocket 3', rak: 'audio-gimbal' })).toBe('gimbal-saku');
		expect(jenisUnit({ nama: 'Rode Wireless GO', rak: 'audio-gimbal' })).toBe('mic-pemancar');
		expect(jenisUnit({ nama: 'Tenda dome', rak: 'camping' })).toBe('umum');
	});

	it('membaca panjang fokus dari nama lensa', () => {
		expect(fokusDari('Sigma 30mm f1.4')).toBe(30);
		expect(fokusDari('Lensa 50 mm f1.8')).toBe(50);
		expect(fokusDari('Lensa tele')).toBeUndefined();
	});

	it('komponen kamera jadi benda yang tepat, jumlah ikut dihitung', () => {
		const induk = { nama: 'Sony A6400 #1', rak: 'kamera' };
		expect(bendaKomponen({ nama: 'Bodi kamera' }, induk).jenis).toBe('kamera');
		expect(bendaKomponen({ nama: 'Baterai NP-FW50' }, induk).jenis).toBe('baterai');
		expect(bendaKomponen({ nama: 'SanDisk 64 GB' }, induk).jenis).toBe('kartu-sd');
		expect(bendaKomponen({ nama: 'Tas Lowepro hitam' }, induk).jenis).toBe('tas');
		expect(bendaKomponen({ nama: 'Tutup belakang' }, induk).jenis).toBe('tutup-belakang');
	});

	it('setiap unit dan paket contoh punya isi tanpa model "umum"', () => {
		const d = buatDataContoh(Date.parse('2026-12-09T18:55:00+07:00')).data;
		for (const u of d.units) {
			const isi = isiUnit(u);
			const jumlah = u.komponen.reduce((s, k) => s + k.jumlah, 0);
			expect(isi.length).toBeGreaterThanOrEqual(jumlah);
			expect(isi.filter((b) => b.jenis === 'umum')).toEqual([]);
		}
		const p = d.paket[0];
		const isiP = isiPaket(
			p,
			d.units.filter((u) => p.unitIds.includes(u.id))
		);
		expect(isiP.map((b) => b.jenis)).toEqual(['gimbal-saku', 'mic-pemancar', 'tripod']);
	});
});

describe('tata letak isi tas', () => {
	const tumpang = (a: Tapak & { x: number; z: number }, b: Tapak & { x: number; z: number }) =>
		Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.z - b.z) < (a.d + b.d) / 2;

	it('tidak ada benda yang bertumpuk dan susunan berpusat di nol', () => {
		const tapak: Tapak[] = [
			{ w: 12, d: 7 },
			{ w: 4, d: 2 },
			{ w: 4, d: 2 },
			{ w: 6, d: 4 },
			{ w: 2.4, d: 3.2 },
			{ w: 10, d: 3 },
			{ w: 14, d: 10 }
		];
		const letak = tataKnolling(tapak);
		const b = tapak.map((t, i) => ({ ...t, ...letak[i] }));
		for (let i = 0; i < b.length; i++)
			for (let j = i + 1; j < b.length; j++) expect(tumpang(b[i], b[j])).toBe(false);
		const minX = Math.min(...b.map((t) => t.x - t.w / 2));
		const maxX = Math.max(...b.map((t) => t.x + t.w / 2));
		const minZ = Math.min(...b.map((t) => t.z - t.d / 2));
		const maxZ = Math.max(...b.map((t) => t.z + t.d / 2));
		expect(Math.abs(minZ + maxZ)).toBeLessThan(1e-9);
		expect(Math.abs(minX + maxX)).toBeLessThan(maxX - minX); // baris rata tengah
	});

	it('satu benda tepat di tengah, masukan kosong aman', () => {
		expect(tataKnolling([{ w: 5, d: 3 }])).toEqual([{ x: 0, z: 0 }]);
		expect(tataKnolling([])).toEqual([]);
	});
});

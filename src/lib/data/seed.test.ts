// Data contoh harus menghasilkan angka yang sama dengan export desain (PRD bagian 9).
import { describe, expect, it } from 'vitest';
import {
	cekPaket,
	cekUnit,
	kalimatRingkasan,
	nomorTiketBerikut,
	persenBalikModal,
	tarifTiket,
	ringkasanHariIni,
	type Konteks
} from '$lib/domain/aturan';
import { pemakaianRak, susunKalender } from '$lib/domain/kalender';
import { kabarToko, pengingatTiket } from '$lib/domain/pengingat';
import { cekPermintaan, samaWa, tiketPenyewa } from '$lib/domain/permintaan';
import { hariKe, pada } from '$lib/domain/waktu';
import { durasi } from '$lib/format';
import { AKUN_PENYEWA_DEMO, buatDataContoh } from './seed';

// Uji di beberapa tanggal supaya relatif-ke-hari-ini benar kapan pun juri membuka.
const TANGGAL = ['2026-12-09T08:00:00+07:00', '2027-02-28T23:30:00+07:00', '2026-12-31T01:00:00+07:00'];

for (const tgl of TANGGAL) {
	describe(`data contoh pada ${tgl}`, () => {
		const { data, permintaan } = buatDataContoh(Date.parse(tgl));
		const H = hariKe(Date.parse(tgl));
		const sekarang = Date.parse(data.toko.demo!.tanggal);
		const ctx: Konteks = { ...data, sekarang, toleransiMenit: data.toko.toleransiMenit };
		const nama = (id: string) => data.pelanggan.find((p) => p.id === id)!.nama;

		it('jam demo 18.55 di hari ini', () => {
			expect(sekarang).toBe(pada(H, '18.55'));
		});

		it('Hari ini: "3 barang kembali hari ini, 1 belum datang", Dimas telat 2 jam 10 menit', () => {
			const r = ringkasanHariIni(ctx);
			const k = kalimatRingkasan(r);
			expect(k.awal + k.sorot + k.akhir).toBe('3 barang kembali hari ini, 1 belum datang.');
			expect(r.belumKembali.map((t) => t.nomor)).toEqual(['SW-1207']);
			expect(durasi(sekarang - Date.parse(r.belumKembali[0].janjiBalik))).toBe('2 jam 10 menit');
			expect(r.kembaliNanti.map((t) => t.nomor)).toEqual(['SW-1208', 'SW-1209']);
			expect(r.keluarHariIni.map((t) => t.nomor)).toEqual(['SW-1211']);
		});

		it('Barang H+1 sampai H+3: tersedia CAM-04, AUD-01, GMB-01, dan PKT-01', () => {
			const rentang = { mulai: pada(H + 1, '00.00'), selesai: pada(H + 3, '00.00') };
			const tersedia = data.units.filter((u) => !cekUnit(u, rentang, ctx)).map((u) => u.kode);
			expect(tersedia.sort()).toEqual(['AUD-01', 'CAM-04', 'GMB-01']);
			expect(cekPaket(data.paket[0], rentang, ctx)).toBeNull();
			// Setelah Rode dipilih terpisah, paket nonaktif.
			expect(
				cekPaket(data.paket[0], rentang, ctx, { keranjang: { unitIds: ['u-aud-01'], paketIds: [] } })
			).toMatchObject({
				jenis: 'dipilih-terpisah'
			});
		});

		it('balik modal sesuai tabel PRD', () => {
			const harap: Record<string, number> = {
				'CAM-01': 71,
				'CAM-02': 84,
				'CAM-03': 62,
				'CAM-04': 38,
				'LNS-01': 55,
				'LNS-02': 91,
				'GMB-01': 47,
				'AUD-01': 22
			};
			for (const u of data.units)
				expect(Math.round(persenBalikModal(u, data.tiket, data.paket, data.units).persen), u.kode).toBe(
					harap[u.kode]
				);
		});

		it('pemakaian rak 68% minggu ini, 54% minggu lalu', () => {
			expect(Math.round(pemakaianRak(ctx, H - 6, 7))).toBe(68);
			expect(Math.round(pemakaianRak(ctx, H - 13, 7))).toBe(54);
		});

		it('kalender 10 hari sama dengan export desain', () => {
			const k = susunKalender(ctx, nama, H, 10);
			const bar = (kode: string) =>
				k.find((b) => b.kode === kode)!.bar.map((b) => [b.dari, b.sampai, b.jenis, b.label]);
			expect(bar('CAM-01')).toEqual([
				[0, 2, 'di-luar', 'Rizky'],
				[5, 8, 'dipesan', 'Nadia']
			]);
			expect(bar('CAM-02')).toEqual([
				[0, 0, 'telat', '+2 jam'],
				[3, 5, 'dipesan', 'Bayu']
			]);
			expect(bar('CAM-03')).toEqual([
				[0, 0, 'di-luar', 'Mbak Salsa'],
				[2, 5, 'dipesan', 'Kevin']
			]);
			expect(bar('CAM-04')).toEqual([[6, 9, 'dipesan', 'Studio Lumen']]);
			expect(bar('LNS-01')).toEqual([[0, 2, 'di-luar', 'Rizky, bareng CAM-01']]);
			expect(bar('LNS-02')).toEqual([
				[0, 1, 'dipesan', 'Ayu, 19.00'],
				[9, 9, 'dipesan', 'Fajar']
			]);
			expect(bar('GMB-01')).toEqual([
				[0, 0, 'di-luar', 'Teguh'],
				[7, 8, 'paket', 'PKT-01 · Nadia']
			]);
			expect(bar('AUD-01')).toEqual([[7, 8, 'paket', 'PKT-01 · Nadia']]);
			expect(bar('PKT-01')).toEqual([
				[0, 0, 'paket', 'Osmo'],
				[7, 8, 'dipesan', 'Nadia']
			]);
		});

		it('BK-0001 milik Rara menahan LNS-01 H+4 sampai H+5 tanpa mengganggu alur juri', () => {
			const ctxP: Konteks = { ...ctx, permintaan };
			expect(permintaan.map((p) => [p.kode, p.status, p.akunPenyewaId])).toEqual([
				['BK-0001', 'menunggu', 'p-rara']
			]);
			expect(cekPermintaan(permintaan[0], ctxP)).toEqual([]);
			const lns = data.units.find((u) => u.kode === 'LNS-01')!;
			expect(
				cekUnit(lns, { mulai: pada(H + 4, '12.00'), selesai: pada(H + 4, '13.00') }, ctxP)
			).toMatchObject({
				jenis: 'diajukan'
			});
			// Alur juri nomor 4 tetap: X-T30 #2, Rode, dan Paket Vlog bisa di H+1 sampai H+3.
			const rentang = { mulai: pada(H + 1, '00.00'), selesai: pada(H + 3, '00.00') };
			const tersedia = data.units.filter((u) => !cekUnit(u, rentang, ctxP)).map((u) => u.kode);
			expect(tersedia.sort()).toEqual(['AUD-01', 'CAM-04', 'GMB-01']);
			expect(Date.parse(permintaan[0].dibuatPada)).toBeLessThan(sekarang);
			expect(kabarToko(permintaan, sekarang, 0).map((k) => k.kode)).toEqual(['BK-0001']);
		});

		it('kalender rak menampilkan BK-0001 sebagai bar diajukan tanpa menggeser bar lain', () => {
			const k = susunKalender({ ...ctx, permintaan }, nama, H, 10);
			expect(
				k.find((b) => b.kode === 'LNS-01')!.bar.map((b) => [b.dari, b.sampai, b.jenis, b.label])
			).toEqual([
				[0, 2, 'di-luar', 'Rizky, bareng CAM-01'],
				[4, 5, 'diajukan', 'BK-0001 · Rara Anindita']
			]);
			expect(
				k.filter((b) => b.kode !== 'LNS-01').every((b) => b.bar.every((x) => x.jenis !== 'diajukan'))
			).toBe(true);
		});

		it('akun penyewa contoh cocok dengan pelanggan dan melihat tiketnya sendiri', () => {
			for (const a of AKUN_PENYEWA_DEMO) {
				// Kata sandi tidak ditulis di repo (panduan lomba); cukup pastikan yang tersimpan berupa hash SHA-256.
				expect(a.sandiHash).toMatch(/^[0-9a-f]{64}$/);
				expect(data.pelanggan.filter((p) => samaWa(p.wa, a.wa))).toHaveLength(1);
			}
			const [dimas, rara] = AKUN_PENYEWA_DEMO;
			const sw1207 = tiketPenyewa(dimas.wa, data).find((t) => t.nomor === 'SW-1207')!;
			expect(
				pengingatTiket(sw1207, sekarang, data.toko, tarifTiket(sw1207, data.units, data.paket))
			).toMatchObject({
				jenis: 'telat',
				denda: { jumlah: 30_000 }
			});
			const milikRara = tiketPenyewa(rara.wa, data);
			expect(milikRara.map((t) => [t.status, t.item[0].unitId])).toEqual([['selesai', 'u-cam-04']]);
		});

		it('nomor tiket unik, 4 angka, dan riwayat sebelum SW-1207', () => {
			expect(nomorTiketBerikut(data.tiket)).toBe('SW-1218');
			const nomor = data.tiket.map((t) => t.nomor);
			expect(new Set(nomor).size).toBe(nomor.length);
			for (const n of nomor) expect(n).toMatch(/^SW-\d{4}$/);
			expect(
				data.tiket.filter((t) => t.status === 'selesai').every((t) => Number(t.nomor.slice(3)) < 1207)
			).toBe(true);
		});

		it('tidak ada tiket yang saling bertabrakan di unit yang sama', () => {
			const hariUnit = new Map<string, string>();
			for (const t of data.tiket) {
				const ids = t.item.flatMap((it) =>
					it.paketId ? data.paket.find((p) => p.id === it.paketId)!.unitIds : [it.unitId!]
				);
				const a = Date.parse(t.ambil);
				const b = Date.parse(t.kembaliPada ?? t.janjiBalik);
				for (const u of ids) {
					for (const [k, v] of hariUnit) {
						const [uid, x, y] = k.split('|');
						if (uid === u && a < Number(y) && Number(x) < b)
							throw new Error(`${t.nomor} bentrok dengan ${v}`);
					}
					hariUnit.set(`${u}|${a}|${b}`, t.nomor);
				}
			}
		});
	});
}

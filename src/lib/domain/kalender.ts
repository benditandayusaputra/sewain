// Bar kalender rak dan pemakaian rak, dihitung dari tiket. Murni, tanpa UI.
import { isTelat, rentangServis, statusPermintaan, unitIdsTiket, type Konteks } from './aturan';
import type { Paket, Permintaan, Servis, Tiket, Unit } from './types';
import { JAM, hariKe, menitDalamHari, ms } from './waktu';

/** (M9) "diajukan": booking penyewa yang masih menunggu jawaban toko. */
export type JenisBar = 'di-luar' | 'dipesan' | 'telat' | 'paket' | 'diajukan';

export interface Bar {
	/** kolom pertama dan terakhir (inklusif), relatif ke hari awal jendela */
	dari: number;
	sampai: number;
	jenis: JenisBar;
	label: string;
	tiket?: Tiket;
	servis?: Servis;
	permintaan?: Permintaan;
	/** untuk bar hatch di baris paket: unit anggota yang menahan */
	unit?: Unit;
}

export interface BarisKalender {
	jenis: 'unit' | 'paket';
	id: string;
	kode: string;
	nama: string;
	rak: string;
	tarifHarian: number;
	bar: Bar[];
}

/**
 * Hari terakhir yang ditempati: hari janji balik, kecuali balik sebelum jam 12 siang (unit sudah bisa
 * disewa lagi hari itu).
 */
export function hariAkhir(t: Pick<Tiket, 'ambil' | 'janjiBalik'>) {
	const akhir = hariKe(t.janjiBalik) - (menitDalamHari(t.janjiBalik) < 12 * 60 ? 1 : 0);
	return Math.max(hariKe(t.ambil), akhir);
}

function rentangHari(t: Tiket, ctx: Konteks): [number, number] | null {
	if (t.status === 'batal' || t.status === 'selesai') return null;
	let akhir = hariAkhir(t);
	if (t.status === 'di-luar') akhir = Math.max(akhir, hariKe(ctx.sekarang));
	return [hariKe(t.ambil), akhir];
}

const namaSingkat = (u: Unit) => (u.namaPendek ?? u.nama).split(' ')[0];

/** Baris kalender untuk `jumlah` hari mulai `hariAwal` (nomor hari WIB). */
export function susunKalender(
	ctx: Konteks,
	namaPelanggan: (id: string) => string,
	hariAwal: number,
	jumlah = 10
): BarisKalender[] {
	const hariIni = hariKe(ctx.sekarang);
	const potong = (a: number, b: number) => {
		const dari = Math.max(a, hariAwal) - hariAwal;
		const sampai = Math.min(b, hariAwal + jumlah - 1) - hariAwal;
		return dari <= sampai ? { dari, sampai } : null;
	};

	const barTiket = (t: Tiket, unitId: string | null, paket?: Paket): Bar | null => {
		const r = rentangHari(t, ctx);
		if (!r) return null;
		const k = potong(...r);
		if (!k) return null;
		const nama = namaPelanggan(t.pelangganId);
		if (isTelat(t, ctx.sekarang, ctx.toleransiMenit)) {
			const jam = Math.floor((ctx.sekarang - ms(t.janjiBalik)) / JAM);
			return { ...k, jenis: 'telat', label: `+${jam} jam`, tiket: t };
		}
		let label = nama;
		const unitPertama = t.item[0]?.unitId;
		if (paket) label = `${paket.kode} · ${nama}`;
		else if (unitId && t.item.length > 1 && unitPertama && unitPertama !== unitId) {
			const kode = ctx.units.find((u) => u.id === unitPertama)?.kode;
			label = `${nama}, bareng ${kode}`;
		} else if (t.status === 'dipesan' && hariKe(t.ambil) === hariIni) {
			label = `${nama}, ${new Date(ms(t.ambil)).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' })}`;
		}
		const jenis = paket ? 'paket' : t.status === 'dipesan' ? 'dipesan' : 'di-luar';
		return { ...k, jenis, label, tiket: t };
	};

	const barServis = (s: Servis): Bar | null => {
		const r = rentangServis(s);
		const akhir = Number.isFinite(r.selesai) ? hariKe(r.selesai - 1) : hariAwal + jumlah;
		const k = potong(hariKe(r.mulai), akhir);
		return k ? { ...k, jenis: 'paket', label: `Servis: ${s.catatan}`, servis: s } : null;
	};

	const menunggu = (ctx.permintaan ?? []).filter((p) => statusPermintaan(p, ctx.sekarang) === 'menunggu');
	const barBooking = (p: Permintaan): Bar | null => {
		const k = potong(hariKe(p.ambil), hariAkhir(p));
		return k ? { ...k, jenis: 'diajukan', label: `${p.kode} · ${p.nama}`, permintaan: p } : null;
	};

	const baris: BarisKalender[] = [];
	for (const u of ctx.units.filter((x) => x.status !== 'nonaktif')) {
		const bar: Bar[] = [];
		for (const t of ctx.tiket) {
			const langsung = t.item.some((it) => it.unitId === u.id);
			const lewatPaket = t.item
				.map((it) => ctx.paket.find((p) => p.id === it.paketId))
				.find((p) => p?.unitIds.includes(u.id));
			if (langsung) {
				const b = barTiket(t, u.id);
				if (b) bar.push(b);
			} else if (lewatPaket) {
				const b = barTiket(t, u.id, lewatPaket);
				if (b) bar.push(b.jenis === 'telat' ? b : { ...b, jenis: 'paket' });
			}
		}
		for (const s of ctx.servis.filter((x) => x.unitId === u.id)) {
			const b = barServis(s);
			if (b) bar.push(b);
		}
		for (const p of menunggu.filter((x) => unitIdsTiket(x, ctx.paket).includes(u.id))) {
			const b = barBooking(p);
			if (b) bar.push(b);
		}
		baris.push({
			jenis: 'unit',
			id: u.id,
			kode: u.kode,
			nama: u.nama,
			rak: u.rak,
			tarifHarian: u.tarifHarian,
			bar: bar.sort((a, b) => a.dari - b.dari)
		});
	}

	for (const p of ctx.paket) {
		const bar: Bar[] = [];
		for (const t of ctx.tiket) {
			if (t.item.some((it) => it.paketId === p.id)) {
				const b = barTiket(t, null);
				if (b) bar.push(b);
				continue;
			}
			// Unit anggota yang keluar sendiri membuat paket tertahan.
			for (const uid of unitIdsTiket(t, ctx.paket).filter((id) => p.unitIds.includes(id))) {
				const r = rentangHari(t, ctx);
				const k = r && potong(...r);
				const unit = ctx.units.find((u) => u.id === uid);
				if (k && unit) bar.push({ ...k, jenis: 'paket', label: namaSingkat(unit), tiket: t, unit });
			}
		}
		for (const pm of menunggu.filter((x) => x.item.some((it) => it.paketId === p.id))) {
			const b = barBooking(pm);
			if (b) bar.push(b);
		}
		baris.push({
			jenis: 'paket',
			id: p.id,
			kode: p.kode,
			nama: p.nama,
			rak: 'paket',
			tarifHarian: p.tarifHarian,
			bar: bar.sort((a, b) => a.dari - b.dari)
		});
	}
	return baris;
}

/**
 * Persen pemakaian rak: hari-unit yang terisi tiket (termasuk yang sudah selesai) dibagi jumlah unit
 * aktif kali jumlah hari.
 */
export function pemakaianRak(ctx: Konteks, hariAwal: number, jumlah: number): number {
	const units = ctx.units.filter((u) => u.status !== 'nonaktif');
	if (!units.length) return 0;
	const terisi = new Set<string>();
	for (const t of ctx.tiket) {
		if (t.status === 'batal') continue;
		const akhir =
			t.status === 'selesai'
				? hariAkhir({ ambil: t.ambil, janjiBalik: t.kembaliPada ?? t.janjiBalik })
				: Math.max(hariAkhir(t), t.status === 'di-luar' ? hariKe(ctx.sekarang) : 0);
		for (const uid of unitIdsTiket(t, ctx.paket)) {
			for (let h = Math.max(hariKe(t.ambil), hariAwal); h <= Math.min(akhir, hariAwal + jumlah - 1); h++)
				terisi.add(`${uid}:${h}`);
		}
	}
	return (terisi.size / (units.length * jumlah)) * 100;
}

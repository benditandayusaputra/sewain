// Teks tampilan dari data tiket. Tidak menghitung aturan bisnis (itu di domain/).
import { hitungTagihan, unitIdsTiket, type Alasan } from './domain/aturan';
import type { Kabar } from './domain/pengingat';
import type { DataToko, Komponen, Tiket, Unit } from './domain/types';
import { angka, jam, rupiah, tanggal, tanggalSingkat } from './format';

export function unitTiket(t: Tiket, d: DataToko): Unit[] {
	return unitIdsTiket(t, d.paket)
		.map((id) => d.units.find((u) => u.id === id))
		.filter((u): u is Unit => !!u);
}

/** "Sony A6400 #2", "Paket Vlog", atau "Sony A6400 #1 + Sigma 30mm f1.4" */
export function namaBarang(t: Tiket, d: DataToko, pendek = false): string {
	return t.item
		.map((it) => {
			if (it.paketId) return d.paket.find((p) => p.id === it.paketId)?.nama ?? 'Paket';
			const u = d.units.find((x) => x.id === it.unitId);
			return (pendek ? u?.namaPendek : undefined) ?? u?.nama ?? 'Unit';
		})
		.join(' + ');
}

export function kodeBarang(t: Tiket, d: DataToko): string {
	return t.item
		.map((it) =>
			it.paketId
				? d.paket.find((p) => p.id === it.paketId)?.kode
				: d.units.find((u) => u.id === it.unitId)?.kode
		)
		.join(' + ');
}

/** Semua komponen yang harus dicek di tiket, termasuk isi paket yang bukan unit. */
export function komponenTiket(t: Tiket, d: DataToko): { unit?: Unit; label: string; komponen: Komponen[] }[] {
	const grup: { unit?: Unit; label: string; komponen: Komponen[] }[] = [];
	for (const it of t.item) {
		if (it.paketId) {
			const p = d.paket.find((x) => x.id === it.paketId);
			for (const uid of p?.unitIds ?? []) {
				const u = d.units.find((x) => x.id === uid);
				if (u) grup.push({ unit: u, label: `${u.kode} ${u.nama}`, komponen: u.komponen });
			}
			if (p?.komponen?.length) grup.push({ label: `Isi ${p.nama}`, komponen: p.komponen });
		} else {
			const u = d.units.find((x) => x.id === it.unitId);
			if (u) grup.push({ unit: u, label: `${u.kode} ${u.nama}`, komponen: u.komponen });
		}
	}
	return grup;
}

export const jumlahKomponen = (t: Tiket, d: DataToko) =>
	komponenTiket(t, d).reduce((s, g) => s + g.komponen.length, 0);

export function fotoTiket(t: Tiket, d: DataToko): string | undefined {
	const it = t.item[0];
	if (!it) return undefined;
	if (it.paketId) return d.paket.find((p) => p.id === it.paketId)?.foto[0];
	return d.units.find((u) => u.id === it.unitId)?.foto[0];
}

export function pesanPengingat(t: Tiket, d: DataToko, nama: string) {
	return `Halo ${nama}, ini ${d.toko.nama}. Mengingatkan ${namaBarang(t, d)} (tiket ${t.nomor}) dijadwalkan kembali ${tanggal(t.janjiBalik)} jam ${jam(t.janjiBalik)}. Lewat dari toleransi ${d.toko.toleransiMenit} menit kena denda ${rupiah(d.toko.dendaPerJam)} per jam. Terima kasih.`;
}

export function pesanNota(t: Tiket, d: DataToko, nama: string) {
	const tg = hitungTagihan(t.tagihan, t.pembayaran);
	const baris = t.tagihan
		.map((b) => `- ${b.label}: ${b.jumlah < 0 ? '-' : ''}${angka(Math.abs(b.jumlah))}`)
		.join('\n');
	return [
		`Nota ${t.nomor} · ${d.toko.nama}`,
		`${namaBarang(t, d)} untuk ${nama}`,
		`Ambil ${tanggal(t.ambil)} ${jam(t.ambil)}, kembali ${t.kembaliPada ? `${tanggal(t.kembaliPada)} ${jam(t.kembaliPada)}` : `${tanggal(t.janjiBalik)} ${jam(t.janjiBalik)}`}`,
		'',
		baris,
		`Total ${rupiah(tg.total)}, dibayar ${rupiah(tg.dibayar)}${tg.sisa > 0 ? `, sisa ${rupiah(tg.sisa)}` : ', LUNAS'}.`,
		t.jaminan.dikembalikanPada
			? `Jaminan ${t.jaminan.jenis} sudah dikembalikan.`
			: `Jaminan ${t.jaminan.jenis} masih kami simpan.`,
		'Terima kasih sudah menyewa.'
	].join('\n');
}

const singkat = (u: Unit) => (u.namaPendek ?? u.nama).split(' ')[0];

/** Alasan tidak tersedia dalam satu frasa pendek. `merah` untuk telat. */
export function teksAlasan(a: Alasan, d: DataToko, mulai: number): { teks: string; merah?: boolean } {
	const nama = (id: string) => d.pelanggan.find((p) => p.id === id)?.nama ?? 'pelanggan';
	switch (a.jenis) {
		case 'tiket':
			if (a.telat) return { teks: `Belum balik, ${nama(a.tiket.pelangganId)}`, merah: true };
			if (Date.parse(a.tiket.ambil) <= mulai)
				return { teks: `Di ${nama(a.tiket.pelangganId)} s.d. ${tanggalSingkat(a.tiket.janjiBalik)}` };
			return { teks: `Dipesan ${nama(a.tiket.pelangganId)} ${tanggalSingkat(a.tiket.ambil)}` };
		case 'servis':
			return {
				teks: a.servis?.selesai ? `Servis s.d. ${tanggalSingkat(a.servis.selesai)}` : 'Sedang servis'
			};
		case 'nonaktif':
			return { teks: 'Tidak disewakan' };
		case 'di-paket':
			return { teks: `Sudah masuk ${a.paket.nama}` };
		case 'dipilih-terpisah':
			return { teks: `${singkat(a.unit)} sudah dipilih terpisah` };
		case 'anggota': {
			const x = teksAlasan(a.alasan, d, mulai);
			return {
				teks: `${singkat(a.unit)}: ${x.teks.charAt(0).toLowerCase()}${x.teks.slice(1)}`,
				merah: x.merah
			};
		}
		case 'diajukan':
			return { teks: `Diajukan ${a.permintaan.nama} ${tanggalSingkat(a.permintaan.ambil)}` };
	}
}

/** (M9) Satu kalimat untuk kabar dan toast, dipakai sisi toko maupun penyewa. */
export function teksKabar(k: Kabar): string {
	switch (k.jenis) {
		case 'booking-masuk':
			return `Booking baru dari ${k.nama} (${k.kode}).`;
		case 'booking-dibatalkan':
			return `${k.nama} membatalkan booking ${k.kode}.`;
		case 'booking-diterima':
			return `Booking ${k.kode} diterima. Cek jam ambilnya di Sewaku.`;
		case 'booking-ditolak':
			return `Booking ${k.kode} ditolak: ${(k.alasan ?? 'tanpa alasan').replace(/[.!]+$/, '')}.`;
		case 'diambil':
			return `${k.kode} sudah kamu ambil. Ingat jam baliknya.`;
		case 'balik-segera':
			return `${k.kode} kembali paling lambat 2 jam lagi.`;
		case 'telat':
			return `${k.kode} lewat jam balik. Dendanya berjalan.`;
		case 'selesai':
			return `${k.kode} selesai. Terima kasih sudah menyewa.`;
	}
}

/**
 * (M9) Alasan untuk penyewa: tidak pernah menyebut penyewa lain, hanya kapan unit bisa dipakai lagi.
 * `merah` tidak dipakai di sini karena telatnya bukan urusan penyewa ini.
 */
export function teksAlasanPenyewa(a: Alasan): string {
	switch (a.jenis) {
		case 'tiket':
			return a.telat
				? 'Belum kembali dari penyewa sebelumnya'
				: `Sudah dipesan s.d. ${tanggalSingkat(a.tiket.janjiBalik)}`;
		case 'diajukan':
			return `Sedang diajukan s.d. ${tanggalSingkat(a.permintaan.janjiBalik)}`;
		case 'servis':
			return a.servis?.selesai ? `Servis s.d. ${tanggalSingkat(a.servis.selesai)}` : 'Sedang servis';
		case 'nonaktif':
			return 'Tidak disewakan';
		case 'di-paket':
			return `Sudah masuk ${a.paket.nama} yang kamu pilih`;
		case 'dipilih-terpisah':
			return `${singkat(a.unit)} sudah kamu pilih terpisah`;
		case 'anggota': {
			const x = teksAlasanPenyewa(a.alasan);
			return `${singkat(a.unit)}: ${x.charAt(0).toLowerCase()}${x.slice(1)}`;
		}
	}
}

export const RAK_PENDEK: Record<string, string> = {
	kamera: 'Kamera',
	lensa: 'Lensa',
	'audio-gimbal': 'Audio',
	paket: 'Paket'
};

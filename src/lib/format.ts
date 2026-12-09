// Format angka dan waktu: id-ID, zona Asia/Jakarta.
import { HARI, JAM, MENIT, ms } from './domain/waktu';

const TZ = 'Asia/Jakarta';
const fAngka = new Intl.NumberFormat('id-ID');
const fJam = new Intl.DateTimeFormat('id-ID', {
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23',
	timeZone: TZ
});
const fHariPendek = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: TZ });
const fHariPanjang = new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: TZ });
const fTgl = new Intl.DateTimeFormat('id-ID', { day: 'numeric', timeZone: TZ });
const fBlnPendek = new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: TZ });
const fBlnPanjang = new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: TZ });
const fTahun = new Intl.DateTimeFormat('id-ID', { year: 'numeric', timeZone: TZ });

type Waktu = string | number;

export const angka = (n: number) => fAngka.format(Math.round(n));

/** "Rp 105.000", negatif "−Rp 10.000" */
export const rupiah = (n: number) => `${n < 0 ? '−' : ''}Rp ${angka(Math.abs(n))}`;

/** "90rb" untuk tarif ringkas; di bawah seribu tetap angka biasa. */
export const ribu = (n: number) => (n >= 1000 && n % 1000 === 0 ? `${angka(n / 1000)}rb` : angka(n));

/** "16.45" */
export const jam = (t: Waktu) => fJam.format(ms(t)).replace(':', '.');

const bln = (t: Waktu) => fBlnPendek.format(ms(t)).replace('.', '');
const hariPendek = (t: Waktu) => fHariPendek.format(ms(t)).replace('.', '');

/** "Rab, 9 Des" */
export const tanggal = (t: Waktu) => `${hariPendek(t)}, ${fTgl.format(ms(t))} ${bln(t)}`;

/** "Sab 12" */
export const tanggalSingkat = (t: Waktu) => `${hariPendek(t)} ${fTgl.format(ms(t))}`;

/** "9 Des" */
export const tglBulan = (t: Waktu) => `${fTgl.format(ms(t))} ${bln(t)}`;

/** "7/12" untuk label foto kondisi */
export const tglAngka = (t: Waktu) =>
	`${fTgl.format(ms(t))}/${new Intl.DateTimeFormat('id-ID', { month: 'numeric', timeZone: TZ }).format(ms(t))}`;

/** "Rabu, 9 Desember 2026" (opsi tanpa tahun) */
export const tanggalPanjang = (t: Waktu, tahun = true) =>
	`${fHariPanjang.format(ms(t))}, ${fTgl.format(ms(t))} ${fBlnPanjang.format(ms(t))}${tahun ? ` ${fTahun.format(ms(t))}` : ''}`;

/** "9 sampai 18 Desember" atau "28 Desember sampai 6 Januari" */
export function rentangTanggal(a: Waktu, b: Waktu) {
	const sama = fBlnPanjang.format(ms(a)) === fBlnPanjang.format(ms(b));
	return sama
		? `${fTgl.format(ms(a))} sampai ${fTgl.format(ms(b))} ${fBlnPanjang.format(ms(b))}`
		: `${fTgl.format(ms(a))} ${fBlnPanjang.format(ms(a))} sampai ${fTgl.format(ms(b))} ${fBlnPanjang.format(ms(b))}`;
}

/** "2 jam 10 menit", "45 menit", "1 hari 3 jam" */
export function durasi(selisih: number) {
	const m = Math.max(0, Math.floor(selisih / MENIT));
	if (m < 60) return `${m} menit`;
	if (selisih < HARI) {
		const j = Math.floor(m / 60);
		const sisa = m % 60;
		return sisa ? `${j} jam ${sisa} menit` : `${j} jam`;
	}
	const h = Math.floor(selisih / HARI);
	const j = Math.floor((selisih % HARI) / JAM);
	return j ? `${h} hari ${j} jam` : `${h} hari`;
}

/** Nomor WA ke format wa.me (62...). */
export const waMe = (wa: string) => {
	const d = wa.replace(/\D/g, '');
	return d.startsWith('0') ? `62${d.slice(1)}` : d;
};

/** Tautan wa.me dengan teks terisi. */
export const tautanWa = (wa: string, teks: string) =>
	`https://wa.me/${waMe(wa)}?text=${encodeURIComponent(teks)}`;

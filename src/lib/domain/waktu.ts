// Waktu toko selalu Asia/Jakarta (UTC+7, tanpa DST), jadi cukup offset tetap.

export const MENIT = 60_000;
export const JAM = 60 * MENIT;
export const HARI = 24 * JAM;
const OFFSET = 7 * JAM;

export const ms = (iso: string | number) => (typeof iso === 'number' ? iso : Date.parse(iso));

/** Nomor hari kalender Jakarta (hari sejak epoch). */
export const hariKe = (t: string | number) => Math.floor((ms(t) + OFFSET) / HARI);

/** Awal hari (00.00 WIB) dari nomor hari. */
export const awalHari = (hari: number) => hari * HARI - OFFSET;

/** "16.45" atau "16:45" menjadi menit sejak tengah malam. */
export function menitDariJam(jam: string): number {
	const m = /^(\d{1,2})[.:](\d{2})$/.exec(jam.trim());
	if (!m) throw new Error(`Format jam tidak dikenal: ${jam}`);
	return Number(m[1]) * 60 + Number(m[2]);
}

/** Waktu (ms) pada hari ke-n pukul "HH.MM" WIB. */
export const pada = (hari: number, jam: string) => awalHari(hari) + menitDariJam(jam) * MENIT;

export const iso = (t: number) => new Date(t).toISOString();

/** Jam WIB dari waktu, sebagai menit sejak tengah malam. */
export const menitDalamHari = (t: string | number) => Math.floor((ms(t) + OFFSET - hariKe(t) * HARI) / MENIT);

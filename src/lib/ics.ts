// M9: berkas kalender (RFC 5545) untuk pengingat ambil dan pengembalian. Alarmnya berbunyi lewat
// aplikasi kalender di HP walaupun Sewain tertutup, tanpa server.

export interface Acara {
	/** unik dan stabil, supaya impor ulang memperbarui acara yang sama */
	uid: string;
	judul: string;
	mulai: number;
	menit?: number;
	lokasi?: string;
	catatan?: string;
	/** menit sebelum mulai, misalnya [1440, 120] */
	alarmMenit: number[];
}

const waktuUtc = (t: number) =>
	new Date(t)
		.toISOString()
		.replace(/[-:]/g, '')
		.replace(/\.\d{3}/, '');

const teks = (s: string) =>
	s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Baris lebih dari 75 oktet dilipat (CRLF + spasi) tanpa memotong karakter UTF-8. */
function lipat(baris: string): string {
	const enc = new TextEncoder();
	const hasil: string[] = [];
	let kini = '';
	let oktet = 0;
	for (const ch of baris) {
		const n = enc.encode(ch).length;
		const batas = hasil.length ? 74 : 75;
		if (oktet + n > batas) {
			hasil.push(kini);
			kini = '';
			oktet = 0;
		}
		kini += ch;
		oktet += n;
	}
	hasil.push(kini);
	return hasil.join('\r\n ');
}

export function berkasIcs(acara: Acara[], dibuat: number): string {
	const baris = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//Sewain//Pengingat sewa//ID',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH'
	];
	for (const a of acara) {
		baris.push(
			'BEGIN:VEVENT',
			`UID:${a.uid}@sewain`,
			`DTSTAMP:${waktuUtc(dibuat)}`,
			`DTSTART:${waktuUtc(a.mulai)}`,
			`DTEND:${waktuUtc(a.mulai + (a.menit ?? 30) * 60_000)}`,
			`SUMMARY:${teks(a.judul)}`
		);
		if (a.lokasi) baris.push(`LOCATION:${teks(a.lokasi)}`);
		if (a.catatan) baris.push(`DESCRIPTION:${teks(a.catatan)}`);
		for (const m of a.alarmMenit)
			baris.push(
				'BEGIN:VALARM',
				'ACTION:DISPLAY',
				`DESCRIPTION:${teks(a.judul)}`,
				`TRIGGER:-PT${m}M`,
				'END:VALARM'
			);
		baris.push('END:VEVENT');
	}
	baris.push('END:VCALENDAR');
	return baris.map(lipat).join('\r\n') + '\r\n';
}

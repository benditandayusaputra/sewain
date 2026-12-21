import { describe, expect, it } from 'vitest';
import { berkasIcs } from './ics';

const MULAI = Date.parse('2026-12-12T17:00:00+07:00');

describe('berkas kalender', () => {
	const isi = berkasIcs(
		[
			{
				uid: 'sw-1218-balik',
				judul: 'Kembalikan Fujifilm X-T30 #2, Rode Wireless GO',
				mulai: MULAI,
				lokasi: 'Rana Kamera; Kemanggisan',
				catatan: 'Cek: baterai 2\ncharger',
				alarmMenit: [1440, 120]
			}
		],
		Date.parse('2026-12-09T18:55:00+07:00')
	);
	const baris = isi.split('\r\n');

	it('memakai CRLF dan waktu UTC', () => {
		expect(isi.endsWith('END:VCALENDAR\r\n')).toBe(true);
		expect(isi.replace(/\r\n/g, '')).not.toContain('\n');
		expect(baris).toContain('DTSTART:20261212T100000Z');
		expect(baris).toContain('DTEND:20261212T103000Z');
	});

	it('alarm 1 hari dan 2 jam sebelum janji balik', () => {
		expect(baris.filter((b) => b.startsWith('TRIGGER:'))).toEqual(['TRIGGER:-PT1440M', 'TRIGGER:-PT120M']);
	});

	it('koma, titik koma, dan baris baru di-escape', () => {
		expect(isi).toContain('SUMMARY:Kembalikan Fujifilm X-T30 #2\\, Rode Wireless GO');
		expect(isi).toContain('LOCATION:Rana Kamera\\; Kemanggisan');
		expect(isi).toContain('DESCRIPTION:Cek: baterai 2\\ncharger');
	});

	it('baris panjang dilipat paling banyak 75 oktet tanpa memotong huruf', () => {
		const panjang = berkasIcs(
			[{ uid: 'x', judul: 'Kamera é '.repeat(20), mulai: MULAI, alarmMenit: [] }],
			MULAI
		);
		const enc = new TextEncoder();
		for (const b of panjang.split('\r\n')) expect(enc.encode(b).length).toBeLessThanOrEqual(75);
		expect(panjang.replace(/\r\n /g, '')).toContain(`SUMMARY:${'Kamera é '.repeat(20)}`);
	});
});

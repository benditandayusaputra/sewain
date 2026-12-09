// Validasi form: pesan selalu menyebut cara memperbaiki. Murni, diuji di form.test.ts.
import { menitDariJam } from './domain/waktu';

export type Galat = Record<string, string | null>;

const digit = (s: string) => s.replace(/\D/g, '');

export function cekWa(v: string, label = 'Nomor WA'): string | null {
	const s = v.trim();
	if (!s) return `Isi ${label.toLowerCase()}, contoh 0812 3456 7890.`;
	if (/[^\d\s+()-]/.test(s)) return `${label} hanya berisi angka. Hapus huruf atau simbol lain.`;
	const d = digit(s);
	const lokal = s.startsWith('+62') ? `0${d.slice(2)}` : d.startsWith('62') ? `0${d.slice(2)}` : d;
	if (!lokal.startsWith('08') || lokal.length < 10) return 'Awali dengan 08 atau +62, minimal 10 angka.';
	if (lokal.length > 14) return `${label} terlalu panjang. Maksimal 14 angka.`;
	return null;
}

/** Nomor telepon kantor (021...) juga diterima untuk pelanggan seperti studio. */
export function cekTelepon(v: string): string | null {
	const d = digit(v);
	if (/^0[2-7]/.test(d) && d.length >= 9 && d.length <= 12) return null;
	return cekWa(v);
}

export function cekLogin(v: string): string | null {
	const s = v.trim();
	if (!s) return 'Isi email atau nomor WA yang kamu pakai saat daftar.';
	if (s.includes('@'))
		return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? null : 'Email belum lengkap. Contoh: nama@toko.id';
	return cekWa(s);
}

export function wajib(v: string | null | undefined, pesan: string): string | null {
	return v && String(v).trim() ? null : pesan;
}

export function cekSandiBaru(v: string): string | null {
	if (!v) return 'Buat kata sandi minimal 8 karakter.';
	if (v.length < 8) return `Kata sandi minimal 8 karakter, kurang ${8 - v.length} lagi.`;
	if (!/\d/.test(v) || !/[a-z]/i.test(v))
		return 'Campur huruf dan angka supaya kata sandi tidak mudah ditebak.';
	return null;
}

export function cekJam(v: string, label: string): string | null {
	try {
		const m = menitDariJam(v);
		return m >= 0 && m < 24 * 60 ? null : `${label} harus antara 00.00 dan 23.59.`;
	} catch {
		return `Tulis ${label.toLowerCase()} seperti 08.00 atau 21.30.`;
	}
}

export function cekRupiah(
	v: string | number,
	label: string,
	opsi: { min?: number; maks?: number } = {}
): string | null {
	const n = typeof v === 'number' ? v : Number(digit(String(v)));
	if (v === '' || Number.isNaN(n)) return `Isi ${label.toLowerCase()} dalam rupiah, contoh 15000.`;
	if (opsi.min !== undefined && n < opsi.min) return `${label} minimal ${opsi.min.toLocaleString('id-ID')}.`;
	if (opsi.maks !== undefined && n > opsi.maks)
		return `${label} maksimal ${opsi.maks.toLocaleString('id-ID')}.`;
	return null;
}

/** Ubah "15.000" atau "Rp 15000" menjadi angka. */
export const keAngka = (v: string | number) => (typeof v === 'number' ? v : Number(digit(v)) || 0);

export const adaGalat = (g: Galat) => Object.values(g).some(Boolean);

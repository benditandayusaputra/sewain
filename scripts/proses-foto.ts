/**
 * Memproses foto contoh dari scripts/foto-mentah/ menjadi WebP di static/foto/
 * berdasarkan design/foto-manifest.json, lalu menulis static/foto/KREDIT.md.
 *
 * Jalankan: pnpm foto
 *
 * Aturan keluaran:
 * - unit/*      crop tengah 4:5, sisi terpanjang 1200 px
 * - kondisi/*   crop tengah 4:3, sisi terpanjang 1200 px
 * - komponen/*  crop persegi, sisi terpanjang 600 px (thumbnail)
 * - landing/*   latar halaman depan: 16:9 sisi 1920 px, kecuali yang ada di LANDING
 * - setiap file juga punya versi kecil "-480.webp" (sisi terpanjang 480 px) untuk srcset
 * - per file maks 120 KB: kualitas turun bertahap (langkah 4) sampai muat, tidak di bawah 55
 * - total static/foto/ harus < 3 MB: kalau lewat, kualitas awal global diturunkan lalu diulang
 * - .rotate() mengikuti orientasi EXIF; metadata tidak ikut (bawaan sharp)
 *
 * - foto lebar di UTUH tidak dipotong 4:5 tapi diletakkan utuh di kanvas 4:5 berlatar buram
 *
 * Pengaturan akhir (run 2026-12-09): WebP effort 6, kualitas awal global 78 (tidak perlu
 * diturunkan), hanya unit/cam-01-3.webp turun ke kualitas 62 agar <= 120 KB.
 * Total static/foto/ sekitar 2,0 MB (70 WebP + KREDIT.md), file terbesar 118 KB.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

type Foto = {
	file: string;
	kode: string | null;
	nama: string;
	sumber: string | null;
	url_halaman: string | null;
	fotografer: string | null;
	lisensi: string | null;
	mentah?: string;
};

const ROOT = path.resolve(import.meta.dirname, '..');
const MENTAH = path.join(ROOT, 'scripts/foto-mentah');
const OUT = path.join(ROOT, 'static/foto');
const MAKS_FILE = 120 * 1024;
const MAKS_TOTAL = 3 * 1024 * 1024;
const KUALITAS_AWAL = 78;
const KUALITAS_MIN = 55;

// Foto lebar yang produknya terpotong parah oleh crop 4:5: jendela sumber (rasio lebar:tinggi)
// dipertahankan utuh, lalu diletakkan di tengah kanvas 4:5 dengan latar foto itu sendiri yang diburamkan.
const UTUH: Record<string, number> = {
	'cam-01-1.webp': 4 / 3,
	'cam-01-2.webp': 1.25,
	'cam-02-1.webp': 4 / 3,
	'cam-02-2.webp': 4 / 3,
	'cam-03-1.webp': 1.2,
	'cam-03-2.webp': 1.3,
	'cam-04-2.webp': 1.3,
	'lns-01-3.webp': 1.3,
	'lns-02-1.webp': 1,
	'lns-02-2.webp': 1.45,
	'lns-02-3.webp': 1.3,
	'aud-01-1.webp': 1.45,
	'aud-01-3.webp': 1.45
};
// Foto tinggi yang produknya tidak di tengah: posisi crop (gravity sharp), bawaan 'centre'.
const POSISI: Record<string, string> = { 'gmb-01-3.webp': 'top', 'tas-kamera.webp': 'bottom' };

// Foto halaman depan yang bukan latar penuh layar.
const LANDING: Record<string, { rasio: number; sisi: number }> = {
	'nota.webp': { rasio: 4 / 5, sisi: 1200 },
	'knolling.webp': { rasio: 3 / 2, sisi: 1600 }
};

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/foto-manifest.json'), 'utf8')) as {
	foto: Foto[];
};

function bentuk(file: string): { rasio: number; sisi: number } {
	if (file.includes('/unit/')) return { rasio: 4 / 5, sisi: 1200 };
	if (file.includes('/kondisi/')) return { rasio: 4 / 3, sisi: 1200 };
	if (file.includes('/komponen/')) return { rasio: 1, sisi: 600 };
	if (file.includes('/landing/')) return LANDING[path.basename(file)] ?? { rasio: 16 / 9, sisi: 1920 };
	throw new Error(`Folder tidak dikenal untuk ${file}`);
}

/** Ukuran keluaran (lebar, tinggi) dengan sisi terpanjang `sisi`, tanpa memperbesar sumber. */
function ukuran(rasio: number, sisi: number, lebarSumber: number, tinggiSumber: number) {
	const cropW = Math.min(lebarSumber, tinggiSumber * rasio);
	const skala = Math.min(1, sisi / Math.max(cropW, cropW / rasio));
	const w = Math.round(cropW * skala);
	return { w, h: Math.round(w / rasio) };
}

/** Jendela tengah selebar `rasio` dari sumber, utuh di tengah kanvas w x h berlatar versi buramnya. */
async function utuh(data: Buffer, sw: number, sh: number, rasio: number, w: number, h: number) {
	const winW = Math.min(sw, Math.round(sh * rasio));
	const fgH = Math.min(h, Math.round(w / (winW / sh)));
	const fg = await sharp(data)
		.extract({ left: Math.round((sw - winW) / 2), top: 0, width: winW, height: sh })
		.resize(w, fgH, { fit: 'cover' })
		.toBuffer();
	const atas = Math.round((h - fgH) / 2);
	// latar: baris tepi atas/bawah diperpanjang lalu diburamkan, jadi menyambung dengan warna latar foto
	const latar = await sharp(fg)
		.extend({ top: atas, bottom: h - fgH - atas, extendWith: 'copy' })
		.blur(40)
		.toBuffer();
	return sharp(
		await sharp(latar)
			.composite([{ input: fg, top: atas, left: 0 }])
			.toBuffer()
	);
}

async function webp(input: ReturnType<typeof sharp>, mulai: number) {
	for (let q = mulai; ; q -= 4) {
		const q2 = Math.max(q, KUALITAS_MIN);
		const buf = await input.clone().webp({ quality: q2, effort: 6 }).toBuffer();
		if (buf.length <= MAKS_FILE || q2 === KUALITAS_MIN) return { buf, q: q2 };
	}
}

async function prosesSemua(mulai: number) {
	const hasil: { file: string; bytes: number; q: number }[] = [];
	const hilang: string[] = [];
	for (const f of manifest.foto) {
		const sumber = f.mentah ? path.join(MENTAH, f.mentah) : '';
		if (!f.mentah || !fs.existsSync(sumber)) {
			hilang.push(`${f.file} (mentah: ${f.mentah ?? 'belum diisi'})`);
			continue;
		}
		const { rasio, sisi } = bentuk(f.file);
		const meta = await sharp(sumber).rotate().toBuffer({ resolveWithObject: true });
		const { width, height } = meta.info;
		const jendela = UTUH[path.basename(f.file)];
		const besar = ukuran(rasio, sisi, width, height);
		const kecil = ukuran(rasio, 480, width, height);
		const tujuan = path.join(ROOT, f.file);
		fs.mkdirSync(path.dirname(tujuan), { recursive: true });
		for (const [ke, u] of [
			[tujuan, besar],
			[tujuan.replace(/\.webp$/, '-480.webp'), kecil]
		] as const) {
			const pipa = jendela
				? await utuh(meta.data, width, height, jendela, u.w, u.h)
				: sharp(meta.data).resize(u.w, u.h, {
						fit: 'cover',
						position: POSISI[path.basename(f.file)] ?? 'centre'
					});
			const { buf, q } = await webp(pipa, mulai);
			fs.writeFileSync(ke, buf);
			hasil.push({ file: path.relative(ROOT, ke).replaceAll('\\', '/'), bytes: buf.length, q });
		}
	}
	return { hasil, hilang };
}

function kredit(foto: Foto[]) {
	const sel = (s: string | null) => (s ?? '').replaceAll('|', '\\|');
	const baris = foto.map(
		(f) =>
			`| ${f.file.replace('static/foto/', '')} | ${sel(f.nama)} | ${sel(f.sumber)} | ${sel(f.fotografer)} | ${sel(f.lisensi)} | [halaman foto](${f.url_halaman ?? ''}) |`
	);
	return [
		'# Kredit foto contoh',
		'',
		'Foto di folder ini hanya untuk data demo Sewain dan latar halaman depan. Semuanya berasal dari sumber berlisensi bebas (Wikimedia Commons dan Unsplash), sudah dipotong (sebagian diberi latar buram agar produk tampak utuh), diperkecil, dan diubah ke WebP. Foto Wikimedia Commons berlisensi CC BY atau CC BY-SA wajib mencantumkan nama pembuat dan lisensinya, seperti di tabel berikut. Foto Unsplash memakai Unsplash License (atribusi tidak wajib, tetap dicatat).',
		'',
		'File ini dibuat otomatis oleh `pnpm foto` dari `design/foto-manifest.json`. Jangan diubah manual.',
		'',
		'| File | Barang | Sumber | Fotografer | Lisensi | Tautan |',
		'| --- | --- | --- | --- | --- | --- |',
		...baris,
		''
	].join('\n');
}

let mulai = KUALITAS_AWAL;
let run = await prosesSemua(mulai);
let total = run.hasil.reduce((a, b) => a + b.bytes, 0);
while (total >= MAKS_TOTAL && mulai > KUALITAS_MIN) {
	mulai = Math.max(KUALITAS_MIN, mulai - 4);
	console.log(`Total ${(total / 1024).toFixed(0)} KB >= 3 MB, ulangi dengan kualitas awal ${mulai}`);
	run = await prosesSemua(mulai);
	total = run.hasil.reduce((a, b) => a + b.bytes, 0);
}

fs.writeFileSync(path.join(OUT, 'KREDIT.md'), kredit(manifest.foto));
total += fs.statSync(path.join(OUT, 'KREDIT.md')).size;

console.table(run.hasil.map((h) => ({ file: h.file, bytes: h.bytes, kualitas: h.q })));
console.log(`Total static/foto/: ${total} bytes (${(total / 1024).toFixed(0)} KB), kualitas awal ${mulai}`);

const kebesaran = run.hasil.filter((h) => h.bytes > MAKS_FILE);
const kosong = manifest.foto.filter((f) => !f.sumber || !f.url_halaman || !f.fotografer || !f.lisensi);
const masalah = [
	...run.hilang.map((h) => `HILANG: ${h}`),
	...kebesaran.map((h) => `LEBIH 120 KB: ${h.file} (${h.bytes})`),
	...kosong.map((f) => `KREDIT BELUM LENGKAP: ${f.file}`),
	...(total >= MAKS_TOTAL ? ['TOTAL static/foto/ >= 3 MB'] : [])
];
masalah.forEach((m) => console.error(m));
if (masalah.length) process.exit(1);

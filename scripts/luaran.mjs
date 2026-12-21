// Luaran lomba: tangkapan alur, gambar sampul README, dan PDF ringkasan (T36).
// Pakai: node scripts/luaran.mjs [baseURL]   (default http://localhost:5173)
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = process.argv[2] ?? 'http://localhost:5173';
const T = resolve('docs/tangkapan');
mkdirSync(T, { recursive: true });
const f = (n) => pathToFileURL(resolve(T, n)).href;
const font = pathToFileURL(
	resolve(
		'node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'
	)
).href;
const mono = pathToFileURL(
	resolve('node_modules/@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2')
).href;

const browser = await chromium.launch();

// ---------- 1. Tangkapan alur di HP ----------
{
	const ctx = await browser.newContext({
		viewport: { width: 390, height: 844 },
		reducedMotion: 'reduce',
		locale: 'id-ID',
		timezoneId: 'Asia/Jakarta',
		deviceScaleFactor: 2
	});
	const p = await ctx.newPage();
	await p.goto(`${BASE}/masuk`);
	await p.getByRole('button', { name: /Coba dengan data contoh/ }).click();
	await p.waitForURL(/hari-ini/);
	await p.goto(`${BASE}/barang`);
	await p.getByRole('button', { name: /^Fujifilm X-T30 #2/ }).click();
	await p.getByRole('button', { name: /^Rode Wireless GO/ }).click();
	// Muat ulang: pilihan tersimpan di sessionStorage, foto lazy sempat dimuat semua.
	await p.reload();
	await p.waitForLoadState('networkidle');
	await p.waitForTimeout(2500);
	await p.screenshot({ path: `${T}/alur-barang-pilih.png` });
	await p.goto(`${BASE}/terima/SW-1207`);
	await p.getByRole('button', { name: 'Kurang Baterai NP-FW50' }).click();
	await p.getByRole('button', { name: 'Sisanya ada' }).click();
	await p.getByRole('button', { name: 'Sudah ada' }).click();
	await p.waitForTimeout(500);
	await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await p.waitForTimeout(300);
	await p.screenshot({ path: `${T}/alur-terima-nota.png` });
	await p.getByRole('button', { name: /Selesai, tagih/ }).click();
	await p.waitForTimeout(900);
	await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await p.screenshot({ path: `${T}/alur-terima-lunas.png` });
	await ctx.close();
}

// ---------- 1b. Dua arah (M9), data segar supaya Dimas masih telat ----------
{
	const ctx = await browser.newContext({
		permissions: ['notifications'],
		viewport: { width: 390, height: 844 },
		reducedMotion: 'reduce',
		locale: 'id-ID',
		timezoneId: 'Asia/Jakarta',
		deviceScaleFactor: 2
	});
	const p = await ctx.newPage();
	await p.goto(`${BASE}/masuk`);
	await p.getByRole('button', { name: /Coba dengan data contoh/ }).click();
	await p.waitForURL(/hari-ini/);
	await p.goto(`${BASE}/permintaan/BK-0001`);
	await p.waitForTimeout(900);
	await p.screenshot({ path: `${T}/dua-toko-booking.png` });
	await p.goto(`${BASE}/masuk?ganti=1`);
	await p.getByRole('button', { name: /Coba sebagai penyewa/ }).click();
	await p.waitForURL(/\/sewa$/);
	await p.goto(`${BASE}/sewa/toko/t-rana`);
	await p.getByRole('button', { name: /^DJI Osmo Pocket 3/ }).click();
	await p.getByRole('link', { name: /Ajukan booking/ }).click();
	await p.getByText('KTP', { exact: true }).click();
	await p.waitForTimeout(600);
	await p.screenshot({ path: `${T}/dua-penyewa-booking.png` });
	await p.getByRole('button', { name: 'Kirim booking' }).click();
	await p.waitForURL(/BK-0002/);
	await p.goto(`${BASE}/sewa`);
	await p.waitForTimeout(1200);
	await p.screenshot({ path: `${T}/dua-penyewa-sewaku.png` });
	await p.goto(`${BASE}/sewa/kabar`);
	await p.waitForTimeout(900);
	await p.screenshot({ path: `${T}/dua-penyewa-kabar.png` });
	await ctx.close();
}

// ---------- 2. Sampul README ----------
const css = `@font-face{font-family:J;src:url(${font});font-weight:200 800}@font-face{font-family:M;src:url(${mono})}
*{box-sizing:border-box}body{margin:0;font-family:J,system-ui,sans-serif;color:#1B1A18}`;
{
	const p = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
	await p.setContent(`<style>${css}
	body{background:#ECE7DC;display:flex;align-items:center;gap:40px;padding:56px;height:900px}
	.d{flex:1;border-radius:14px;overflow:hidden;box-shadow:0 20px 60px rgba(27,26,24,.18)}
	.d img{display:block;width:100%}
	.h{width:300px;flex:none;border:10px solid #1B1A18;border-radius:36px;overflow:hidden;box-shadow:0 20px 60px rgba(27,26,24,.25)}
	.h img{display:block;width:100%}</style>
	<div class="d"><img src="${f('hari-ini-1440-light.png')}"></div><div class="h"><img src="${f('hari-ini-390-light.png')}"></div>`);
	await p.waitForTimeout(500);
	await p.screenshot({ path: `${T}/sampul.png` });
	await p.close();
}

// ---------- 3. PDF ringkasan ----------
const identitas = JSON.parse(readFileSync(resolve('scripts/identitas.json'), 'utf8'));
const img = (n, w = '100%') => `<img src="${f(n)}" style="width:${w}">`;
const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>${css}
@page{size:A4;margin:16mm 16mm 14mm}
body{font-size:10pt;line-height:1.45}
h1{font-size:28pt;letter-spacing:-.03em;margin:0 0 4px;line-height:1.1}
h2{font-size:14pt;letter-spacing:-.01em;margin:16px 0 6px}
h3{font-size:11pt;margin:10px 0 4px}
p{margin:0 0 6px}ul,ol{margin:0 0 6px;padding-left:18px}li{margin:0 0 2px}
.m{font-family:M,monospace}.mu{color:#5E5B55}
.lbl{font-family:M,monospace;font-size:8pt;letter-spacing:.08em;text-transform:uppercase;color:#5E5B55}
.stamp{display:inline-block;font-family:M,monospace;font-size:8pt;font-weight:600;letter-spacing:.1em;color:#C2410C;border:1.5px solid #C2410C;border-radius:3px;padding:2px 6px;transform:rotate(-5deg)}
.page{page-break-after:always}.page:last-child{page-break-after:auto}
table{border-collapse:collapse;width:100%;font-size:9.5pt}td,th{border-top:1px solid #E2DFD8;padding:4px 6px;text-align:left;vertical-align:top}th{font-weight:700}
.grid{display:grid;gap:10px}.g2{grid-template-columns:1fr 1fr}.g4{grid-template-columns:repeat(4,1fr)}.g3{grid-template-columns:repeat(3,1fr)}.g6{grid-template-columns:repeat(6,1fr)}
.shot{border:1px solid #E2DFD8;border-radius:8px;overflow:hidden;line-height:0}.shot img{display:block;width:100%}
.cap{font-size:8.5pt;color:#5E5B55;margin-top:3px;line-height:1.3}
.box{background:#F6F5F2;border:1px solid #E2DFD8;border-radius:10px;padding:10px 12px}
.logo{display:flex;align-items:center;gap:8px;margin-bottom:14px}.logo b{font-size:18pt;letter-spacing:-.03em}
</style></head><body>

<section class="page">
	<div class="logo"><img src="${pathToFileURL(resolve('static/logo/sewain-app-icon.svg')).href}" width="34"><b>sewain</b> <span class="stamp">KATEGORI A</span></div>
	<h1>Meja sewa digital untuk toko rental kamera</h1>
	<p class="mu">AXIS 2026 Frontend Development Competition · Business &amp; Enterprise Digitalization</p>
	<div class="box" style="margin:12px 0">
		<table><tr><th style="width:32%">Tim</th><td>${identitas.tim}</td></tr>
		<tr><th>Perguruan tinggi</th><td>${identitas.kampus}</td></tr>
		<tr><th>Anggota</th><td>${identitas.anggota}</td></tr>
		<tr><th>Website</th><td class="m">sewain.benditandayusaputra.io</td></tr>
		<tr><th>Repository</th><td class="m">github.com/benditandayusaputra/sewain</td></tr></table>
	</div>
	<h2>Masalah</h2>
	<p>Toko rental kamera kecil mencatat sewa di buku nota dan chat WhatsApp. Akibatnya:</p>
	<ul><li>barang kembali kurang komponen (baterai, charger, kartu memori) tanpa ketahuan;</li>
	<li>satu unit terpesan dobel karena stok dicatat per model, bukan per unit;</li>
	<li>paket bundling bentrok dengan unit yang sedang keluar;</li>
	<li>KTP atau KTM jaminan tercecer, denda telat dihitung kira-kira;</li>
	<li>pemilik tidak tahu unit mana yang sudah balik modal.</li></ul>
	<h2>Target pengguna</h2>
	<div class="grid g3">
		<div class="box"><b>Petugas toko</b><p class="mu">Pengguna harian di HP. Melayani penyewa di meja, menyerahkan dan menerima barang.</p></div>
		<div class="box"><b>Pemilik toko</b><p class="mu">Desktop dan HP. Arif, pemilik Rana Kamera (9 unit). Butuh jadwal semua unit, uang masuk, denda, dan balik modal.</p></div>
		<div class="box"><b>Penyewa</b><p class="mu">HP. Dimas dan Rara. Booking, tahu kapan barang siap diambil, dan diingatkan sebelum jam balik.</p></div>
	</div>
	<h2>Solusi</h2>
	<p>Sewain mengikuti kerja meja sewa yang nyata: lihat apa yang harus diurus hari ini, pilih unit dari katalog foto berdasarkan tanggal, serahkan barang dengan cek kelengkapan per komponen, lalu terima kembali dengan foto kondisi berdampingan dan denda yang terhitung sendiri. Penyewa ikut memakai aplikasi yang sama: booking, menerima jawaban toko, dan mendapat pengingat jam balik. Semua berjalan di browser tanpa server.</p>
</section>

<section class="page">
	<h2 style="margin-top:0">Enam pembeda</h2>
	<ol><li><b>Kelengkapan per komponen.</b> Setiap unit punya daftar komponen dengan harga ganti. Dicek saat keluar dan kembali; yang kurang langsung jadi tagihan.</li>
	<li><b>Foto kondisi berdampingan.</b> Foto saat keluar dan saat kembali tampil sebelahan, jadi goresan baru mudah dicatat.</li>
	<li><b>Paket bundling yang sadar unit.</b> Paket Vlog otomatis nonaktif kalau salah satu isinya keluar atau sudah dipilih terpisah, lengkap dengan alasannya.</li>
	<li><b>Jaminan identitas tercatat.</b> KTP, KTM, atau SIM dicatat per tiket dan otomatis ditandai dikembalikan saat lunas.</li>
	<li><b>Balik modal per unit.</b> Pendapatan sewa dibandingkan harga beli; sewa paket dibagi ke unit isinya.</li>
	<li><b>Dua arah, tanpa server.</b> Toko dan penyewa membaca tiket yang sama. Booking, jawaban toko, serah terima, dan pengembalian langsung terlihat di sisi lain (antartab di satu browser), dengan pengingat jam balik dan berkas kalender beralarm.</li></ol>
	<h2>Alur utama</h2>
	<table>
		<tr><th class="m">1</th><td><b>Masuk</b> dengan "Coba dengan data contoh" ke toko demo Rana Kamera.</td></tr>
		<tr><th class="m">2</th><td><b>Hari ini</b>: "3 barang kembali hari ini, 1 belum datang". Dimas telat 2 jam 10 menit.</td></tr>
		<tr><th class="m">3</th><td><b>Terima barang Dimas</b>: baterai kembali 1 dari 2. Telat 2 jam × Rp 15.000 + ganti baterai Rp 75.000 = <b>Rp 105.000</b>. Nota LUNAS, KTP dikembalikan, unit kembali ke rak.</td></tr>
		<tr><th class="m">4</th><td><b>Sewa baru</b> 10 sampai 12 Des: X-T30 #2 + Rode. Paket Vlog nonaktif karena Rode dipilih terpisah. Total <b>Rp 300.000</b>.</td></tr>
		<tr><th class="m">5</th><td><b>Buat tiket</b>: penyewa, jaminan KTM, janji balik, DP. Nomor WA salah ditolak dengan pesan cara memperbaiki.</td></tr>
		<tr><th class="m">6</th><td><b>Serahkan</b>: checklist komponen dan foto kondisi keluar, tiket berpindah ke "di luar".</td></tr>
		<tr><th class="m">7</th><td><b>Desktop</b>: kalender rak menampilkan perubahan, lalu Balik modal per unit.</td></tr>
		<tr><th class="m">8</th><td><b>Saling tahu</b>: tab penyewa (Dimas) menampilkan telat dan denda Rp 30.000; begitu tab toko menerima barang, tab penyewa langsung menampilkan SW-1207 selesai.</td></tr>
		<tr><th class="m">9</th><td><b>Booking dari penyewa</b>: Dimas mengajukan Osmo Pocket 3, tab toko langsung mendapat kabar, toko menerima, penyewa mendapat tiket yang bisa ditambahkan ke kalender HP.</td></tr>
	</table>
	<h2>Rancangan layar</h2>
	<p>Bahasa visual "meja kasir toko rental": kartu berbentuk tiket dengan garis sobekan, penanda aktif berbentuk label gantung, stempel miring untuk status singkat, dan angka memakai font mono. Oranye hanya untuk aksi utama dan "hari ini"; telat selalu merah. HP dan desktop dirancang terpisah, empat gaya tampilan dalam tema terang dan gelap, animasi GSAP yang menjelaskan perubahan status, dan skeleton tanpa lompatan tata letak. Penyewa memakai bahasa visual yang sama dengan menu yang lebih sedikit.</p>
</section>

<section class="page">
	<h2 style="margin-top:0">Tangkapan layar: alur di HP</h2>
	<div class="grid g3" style="width:80%;margin:0 auto">
		<div><div class="shot">${img('hari-ini-390-light.png')}</div><div class="cap">Hari ini: ringkasan, tiket telat merah, kembali nanti, keluar hari ini.</div></div>
		<div><div class="shot">${img('alur-barang-pilih.png')}</div><div class="cap">Barang: dua unit dipilih, Paket Vlog nonaktif dengan alasan, total Rp 300.000.</div></div>
		<div><div class="shot">${img('terima_SW-1207-390-light.png')}</div><div class="cap">Terima barang: foto keluar dan kembali berdampingan, checklist komponen.</div></div>
		<div><div class="shot">${img('alur-terima-nota.png')}</div><div class="cap">Nota: telat Rp 30.000 dan baterai Rp 75.000, tagih Rp 105.000.</div></div>
		<div><div class="shot">${img('alur-terima-lunas.png')}</div><div class="cap">Selesai: cap LUNAS, KTP Dimas dikembalikan, unit kembali ke rak.</div></div>
		<div><div class="shot">${img('modal-390-light.png')}</div><div class="cap">Balik modal per unit dengan bar persen.</div></div>
	</div>
</section>

<section class="page">
	<h2 style="margin-top:0">Tangkapan layar: dua arah, toko dan penyewa</h2>
	<div class="grid g4">
		<div><div class="shot">${img('dua-penyewa-sewaku.png')}</div><div class="cap">Sewaku: pengingat telat dengan denda berjalan, lalu sewa aktif dan booking.</div></div>
		<div><div class="shot">${img('dua-penyewa-booking.png')}</div><div class="cap">Penyewa mengajukan booking: biaya, jam, jaminan. Barang ditahan sampai toko menjawab.</div></div>
		<div><div class="shot">${img('dua-toko-booking.png')}</div><div class="cap">Toko meninjau booking: pelanggan lama, cek bentrok, terima atau tolak dengan alasan.</div></div>
		<div><div class="shot">${img('dua-penyewa-kabar.png')}</div><div class="cap">Kabar penyewa dengan tanda baru, plus notifikasi browser saat tab di belakang.</div></div>
	</div>
	<p class="mu" style="margin-top:10px">Tanpa server, toko dan penyewa saling tahu secara langsung di satu browser (event <span class="m">storage</span> antartab, tulis dengan pola baca, ubah, simpan). Antarperangkat lewat tautan WhatsApp dan berkas kalender <span class="m">.ics</span> yang alarmnya berbunyi walaupun Sewain tertutup.</p>
	<h2>Teknologi</h2>
	<table>
		<tr><th style="width:28%">Framework</th><td>SvelteKit 2, Svelte 5 (runes), TypeScript strict, adapter-static (SPA)</td></tr>
		<tr><th>Gaya</th><td>Tailwind CSS v4 dengan token desain sendiri (tidak ada warna di luar token), font self-host</td></tr>
		<tr><th>Animasi</th><td>GSAP 3 + Flip di satu lapisan (dimuat saat browser senggang), mati saat reduced motion</td></tr>
		<tr><th>Data</th><td>localStorage per toko dengan versi skema dan migrasi; booking penyewa di kunci terpisah; sinkron antartab lewat event storage; data contoh relatif terhadap hari ini</td></tr>
		<tr><th>Mutu</th><td>127 unit test (Vitest), 60 tes Playwright untuk alur juri 1 sampai 9 di HP dan desktop (termasuk dua tab toko dan penyewa), axe tanpa pelanggaran serius di 32 rute × 4 gaya × 2 tema, Lighthouse mobile 94 / 100 / 100, CLS 0</td></tr>
		<tr><th>Hosting</th><td>VPS sendiri (nginx di belakang Caddy), deploy otomatis per push</td></tr>
	</table>
</section>

<section class="page">
	<h2 style="margin-top:0">Tangkapan layar: desktop</h2>
	<div class="shot">${img('hari-ini-1440-light.png')}</div><div class="cap">Meja sewa: kalender rak 10 hari (di luar, dipesan, belum kembali, tertahan paket) dan panel tiket hari ini.</div>
	<div class="grid g2" style="margin-top:10px">
		<div><div class="shot">${img('barang-1440-dark.png')}</div><div class="cap">Katalog barang, tema gelap.</div></div>
		<div><div class="shot">${img('modal-1440-light.png')}</div><div class="cap">Balik modal desktop.</div></div>
	</div>
</section>
</body></html>`;
const tmp = resolve(T, '_ringkasan.html');
writeFileSync(tmp, html);
const p = await browser.newPage();
await p.goto(pathToFileURL(tmp).href);
await p.waitForTimeout(800);
await p.pdf({
	path: resolve('docs/ringkasan-sewain.pdf'),
	format: 'A4',
	printBackground: true,
	preferCSSPageSize: true
});
await browser.close();
const pdf = readFileSync(resolve('docs/ringkasan-sewain.pdf'), 'latin1');
const halaman = (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
console.log('PDF halaman:', halaman);
if (halaman < 3 || halaman > 5) process.exit(1);

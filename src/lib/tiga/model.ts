// D09: model 3D prosedural untuk barang rental. Dibangun dari primitif three.js (bubut, ekstrusi,
// kotak membulat) supaya ringan, konsisten gayanya, tanpa merek, dan tanpa berkas unduhan.
// Satuan kira-kira sentimeter. Setiap model berdiri di y = 0 dengan bagian depan menghadap +z.
// Warna material adalah data model (cat, karet, logam), bukan warna antarmuka, jadi tidak lewat token.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Benda, JenisModel } from './jenis';

export type Bahan = ReturnType<typeof buatBahan>;

// ---------- Tekstur kanvas ----------

function kanvas(w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void, warna = true) {
	const el = document.createElement('canvas');
	el.width = w;
	el.height = h;
	gambar(el.getContext('2d')!);
	const t = new T.CanvasTexture(el);
	if (warna) t.colorSpace = T.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
}

/** Bintik halus untuk kulit sintetis dan karet grip (bump map). */
function teksturBintik(skala = 1) {
	const t = kanvas(
		256,
		256,
		(c) => {
			c.fillStyle = '#808080';
			c.fillRect(0, 0, 256, 256);
			for (let i = 0; i < 5200; i++) {
				const v = 90 + Math.random() * 90;
				c.fillStyle = `rgb(${v},${v},${v})`;
				c.beginPath();
				c.arc(Math.random() * 256, Math.random() * 256, 0.6 + Math.random() * 1.6, 0, Math.PI * 2);
				c.fill();
			}
		},
		false
	);
	t.wrapS = t.wrapT = T.RepeatWrapping;
	t.repeat.set(3 * skala, 3 * skala);
	return t;
}

/** Anyaman kain untuk strap dan tas. */
function teksturTenun() {
	const t = kanvas(
		128,
		128,
		(c) => {
			c.fillStyle = '#808080';
			c.fillRect(0, 0, 128, 128);
			for (let y = 0; y < 128; y += 4)
				for (let x = 0; x < 128; x += 4) {
					c.fillStyle = (x + y) % 8 === 0 ? '#b0b0b0' : '#505050';
					c.fillRect(x, y, 4, 2);
				}
		},
		false
	);
	t.wrapS = t.wrapT = T.RepeatWrapping;
	t.repeat.set(6, 6);
	return t;
}

/** Teks melingkar untuk dial dan cincin depan lensa (UV RingGeometry planar, jadi pusat kanvas = pusat cincin). */
function teksMelingkar(isi: string[], warnaLatar: string, warnaTeks: string, radius = 0.78, ukuran = 34) {
	return kanvas(512, 512, (c) => {
		c.fillStyle = warnaLatar;
		c.fillRect(0, 0, 512, 512);
		c.fillStyle = warnaTeks;
		c.font = `600 ${ukuran}px "Geist Mono", ui-monospace, monospace`;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		isi.forEach((s, i) => {
			const a = (i / isi.length) * Math.PI * 2 - Math.PI / 2;
			c.save();
			c.translate(256 + Math.cos(a) * 256 * radius, 256 + Math.sin(a) * 256 * radius);
			c.rotate(a + Math.PI / 2);
			c.fillText(s, 0, 0);
			c.restore();
		});
	});
}

// ---------- Bahan ----------

export function buatBahan() {
	const bintik = teksturBintik();
	const tenun = teksturTenun();
	return {
		bodi: new T.MeshPhysicalMaterial({
			color: 0x1c1d20,
			side: T.DoubleSide,
			roughness: 0.5,
			metalness: 0.08,
			clearcoat: 0.35,
			clearcoatRoughness: 0.45
		}),
		kulit: new T.MeshStandardMaterial({ color: 0x161618, roughness: 0.9, bumpMap: bintik, bumpScale: 0.9 }),
		karet: new T.MeshStandardMaterial({ color: 0x131314, roughness: 0.96, side: T.DoubleSide }),
		perak: new T.MeshStandardMaterial({ color: 0xd3d5d9, metalness: 1, roughness: 0.3, side: T.DoubleSide }),
		logamGelap: new T.MeshStandardMaterial({ color: 0x2b2c30, metalness: 0.8, roughness: 0.4 }),
		kaca: new T.MeshPhysicalMaterial({
			color: 0x060a12,
			side: T.DoubleSide,
			roughness: 0.03,
			metalness: 0.25,
			clearcoat: 1,
			clearcoatRoughness: 0.02,
			iridescence: 1,
			iridescenceIOR: 1.7,
			iridescenceThicknessRange: [180, 520]
		}),
		layar: new T.MeshPhysicalMaterial({ color: 0x08090b, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
		abu: new T.MeshPhysicalMaterial({ color: 0x2f3135, roughness: 0.55, metalness: 0.15, clearcoat: 0.2 }),
		abuMuda: new T.MeshStandardMaterial({ color: 0x9a9da3, roughness: 0.5, metalness: 0.2 }),
		emas: new T.MeshStandardMaterial({ color: 0xd9b45c, metalness: 1, roughness: 0.28 }),
		kain: new T.MeshStandardMaterial({ color: 0x202226, roughness: 1, bumpMap: tenun, bumpScale: 0.7 }),
		kainOranye: new T.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.95, bumpMap: tenun, bumpScale: 0.6 }),
		krem: new T.MeshStandardMaterial({ color: 0xe8e3d8, roughness: 0.7 }),
		merah: new T.MeshStandardMaterial({ color: 0xc8231b, roughness: 0.45 }),
		ledHijau: new T.MeshStandardMaterial({ color: 0x0a0a0a, emissive: 0x39d353, emissiveIntensity: 2 }),
		bening: new T.MeshPhysicalMaterial({
			color: 0xdfe6ee,
			roughness: 0.15,
			transparent: true,
			opacity: 0.42,
			clearcoat: 1,
			side: T.DoubleSide
		}),
		tali: new T.MeshStandardMaterial({ color: 0xd8cdb4, roughness: 0.95 }),
		dalam: new T.MeshStandardMaterial({ color: 0x18181a, roughness: 0.8, side: T.DoubleSide })
	};
}

// ---------- Primitif ----------

type M = T.Material;

function kotak(w: number, h: number, d: number, r: number, m: M, x = 0, y = 0, z = 0) {
	const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2) - 1e-4), m);
	mesh.position.set(x, y, z);
	return mesh;
}

/** Bubut profil [radius, tinggi] mengelilingi sumbu y. */
function bubut(profil: [number, number][], m: M, segmen = 72) {
	return new T.Mesh(
		new T.LatheGeometry(
			profil.map(([r, y]) => new T.Vector2(r, y)),
			segmen
		),
		m
	);
}

function silinder(r: number, h: number, m: M, x = 0, y = 0, z = 0, segmen = 48) {
	const mesh = new T.Mesh(new T.CylinderGeometry(r, r, h, segmen), m);
	mesh.position.set(x, y, z);
	return mesh;
}

/** Cincin bergerigi (dial, cincin fokus): gigi trapesium diekstrusi sepanjang y dari 0 sampai tinggi. */
function gerigi(r: number, tinggi: number, gigi: number, dalam: number, m: M) {
	const s = new T.Shape();
	const n = gigi * 4;
	for (let i = 0; i <= n; i++) {
		const a = (i / n) * Math.PI * 2;
		const rr = i % 4 < 2 ? r : r - dalam;
		const [x, y] = [Math.cos(a) * rr, Math.sin(a) * rr];
		if (i) s.lineTo(x, y);
		else s.moveTo(x, y);
	}
	const g = new T.ExtrudeGeometry(s, {
		depth: tinggi,
		bevelEnabled: true,
		bevelThickness: Math.min(0.04, tinggi / 6),
		bevelSize: Math.min(0.04, dalam / 2),
		bevelSegments: 2,
		curveSegments: 1
	});
	g.rotateX(-Math.PI / 2);
	return new T.Mesh(g, m);
}

function persegiBulat(w: number, h: number, r: number) {
	const s = new T.Shape();
	const [x, y] = [-w / 2, -h / 2];
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.quadraticCurveTo(x + w, y, x + w, y + r);
	s.lineTo(x + w, y + h - r);
	s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	s.lineTo(x + r, y + h);
	s.quadraticCurveTo(x, y + h, x, y + h - r);
	s.lineTo(x, y + r);
	s.quadraticCurveTo(x, y, x + r, y);
	return s;
}

/** Bidang tipis dengan tekstur, menghadap +z (untuk label, layar, cetakan). */
function stiker(w: number, h: number, map: T.Texture, opsi: Partial<T.MeshStandardMaterialParameters> = {}) {
	return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map, roughness: 0.6, ...opsi }));
}

function grup(...anak: T.Object3D[]) {
	const g = new T.Group();
	g.add(...anak);
	return g;
}

// ---------- Model ----------

/** Lensa kit ringkas yang terpasang di bodi (sumbu +z). */
function lensaKit(b: Bahan, perak = false) {
	const g = grup(
		bubut(
			[
				[2.2, 0],
				[2.35, 0.05],
				[2.35, 0.5],
				[2.3, 0.55],
				[2.3, 3.6],
				[2.42, 3.75],
				[2.42, 4.1],
				[2.1, 4.12],
				[2.0, 3.95]
			],
			perak ? b.perak : b.bodi
		)
	);
	const cincin = gerigi(2.42, 1.5, 60, 0.07, b.karet);
	cincin.position.y = 1.2;
	const kaca = bubut(
		[
			[0, 3.98],
			[1.2, 3.92],
			[1.9, 3.78],
			[2.0, 3.72]
		],
		b.kaca
	);
	const cetak = new T.Mesh(
		new T.RingGeometry(1.98, 2.1, 72),
		new T.MeshStandardMaterial({
			map: teksMelingkar(['16-50', '1:3.5-5.6', 'OSS', 'Ø40.5'], '#0b0b0c', '#bfc2c7', 0.96, 20),
			roughness: 0.5
		})
	);
	cetak.rotation.x = -Math.PI / 2;
	cetak.position.y = 4.11;
	g.add(cincin, kaca, cetak);
	g.rotation.x = Math.PI / 2;
	return g;
}

function kamera(b: Bahan) {
	const g = grup(
		kotak(12, 6.6, 3.0, 0.55, b.bodi, 0, 3.3, 0),
		kotak(3.1, 6.6, 2.4, 0.95, b.kulit, -4.25, 3.3, 1.2),
		kotak(7.6, 5.2, 0.2, 0.1, b.kulit, 1.2, 3.2, 1.5)
	);
	// Dudukan lensa dan lensa kit
	const dudukan = silinder(2.55, 0.32, b.perak, 0.7, 3.2, 1.62);
	dudukan.rotation.x = Math.PI / 2;
	const lensa = lensaKit(b);
	lensa.position.set(0.7, 3.2, 1.7);
	// Atas: tombol rana, dial mode, dial kontrol, hot shoe
	const rana = silinder(0.42, 0.28, b.perak, -4.35, 6.82, 1.35);
	const kerahRana = gerigi(0.62, 0.16, 24, 0.05, b.logamGelap);
	kerahRana.position.set(-4.35, 6.62, 1.35);
	const dialMode = gerigi(0.9, 0.5, 30, 0.07, b.logamGelap);
	dialMode.position.set(-2.5, 6.6, -0.45);
	const atasDial = new T.Mesh(
		new T.CircleGeometry(0.84, 48),
		new T.MeshStandardMaterial({
			map: teksMelingkar(['M', 'A', 'S', 'P', 'AUTO', 'MR', 'S&Q'], '#1c1d20', '#d9dadd', 0.66, 46),
			roughness: 0.5,
			metalness: 0.3
		})
	);
	atasDial.rotation.x = -Math.PI / 2;
	atasDial.position.set(-2.5, 7.13, -0.45);
	const hotShoe = kotak(2.0, 0.22, 1.9, 0.05, b.logamGelap, 0.7, 6.68, -0.2);
	// Jendela bidik di pojok kiri belakang, layar belakang, tombol
	const evf = kotak(2.7, 1.7, 0.55, 0.25, b.karet, 4.15, 5.45, -1.75);
	const kacaEvf = kotak(1.5, 1.0, 0.05, 0.05, b.layar, 4.15, 5.45, -2.04);
	const layar = kotak(7.0, 4.2, 0.2, 0.12, b.layar, 1.2, 3.0, -1.6);
	const bingkai = kotak(7.3, 4.5, 0.12, 0.18, b.karet, 1.2, 3.0, -1.52);
	const roda = gerigi(0.62, 0.2, 28, 0.05, b.logamGelap);
	roda.rotation.x = Math.PI / 2;
	roda.position.set(-4.25, 2.6, -1.5);
	const tombol = [5.2, 4.3, 1.5].map((y) => silinder(0.24, 0.14, b.logamGelap, -4.6, y, -1.55, 24));
	tombol.forEach((t) => (t.rotation.x = Math.PI / 2));
	// Lubang tali di kedua sisi
	const lug = [-6.05, 6.05].map((x) => {
		const m = new T.Mesh(new T.TorusGeometry(0.32, 0.09, 12, 24), b.perak);
		m.position.set(x, 5.7, 0);
		m.rotation.y = Math.PI / 2;
		return m;
	});
	g.add(dudukan, lensa, rana, kerahRana, dialMode, atasDial, hotShoe, evf, kacaEvf, layar, bingkai, roda, ...tombol, ...lug);
	return { obj: g, tag: new T.Vector3(6.05, 5.7, 0) };
}

/** Prisma jendela bidik (punuk) gaya SLR klasik. */
function punuk(m: M, bawah: number, atas: number, tinggi: number, tebal: number) {
	const s = new T.Shape();
	s.moveTo(-bawah / 2, 0);
	s.lineTo(bawah / 2, 0);
	s.lineTo(atas / 2, tinggi);
	s.lineTo(-atas / 2, tinggi);
	s.closePath();
	const geo = new T.ExtrudeGeometry(s, {
		depth: tebal,
		bevelEnabled: true,
		bevelThickness: 0.12,
		bevelSize: 0.12,
		bevelSegments: 3
	});
	geo.translate(0, 0, -tebal / 2);
	return new T.Mesh(geo, m);
}

function dialAtas(b: Bahan, r: number, h: number, angka: string[]) {
	const d = gerigi(r, h, 36, 0.06, b.perak);
	const atas = new T.Mesh(
		new T.CircleGeometry(r - 0.06, 48),
		new T.MeshStandardMaterial({
			map: teksMelingkar(angka, '#cfd1d5', '#16171a', 0.72, angka.length > 8 ? 30 : 40),
			metalness: 0.6,
			roughness: 0.35
		})
	);
	atas.rotation.x = -Math.PI / 2;
	atas.position.y = h + 0.045;
	return grup(d, atas);
}

function kameraRetro(b: Bahan) {
	const g = grup(
		kotak(11.8, 4.5, 3.2, 0.4, b.kulit, 0, 2.3, 0),
		kotak(11.8, 2.0, 3.2, 0.4, b.perak, 0, 5.4, 0),
		kotak(11.86, 0.08, 3.26, 0.04, b.logamGelap, 0, 4.55, 0)
	);
	const p = punuk(b.perak, 4.8, 2.7, 2.1, 2.9);
	p.position.set(0.4, 6.2, 0);
	const kacaDepan = kotak(1.1, 0.5, 0.05, 0.05, b.layar, 0.4, 7.2, 1.62);
	const dudukan = silinder(2.5, 0.3, b.perak, 0.4, 3.0, 1.62);
	dudukan.rotation.x = Math.PI / 2;
	const lensa = lensaKit(b, true);
	lensa.position.set(0.4, 3.0, 1.7);
	const rana = dialAtas(b, 1.0, 0.7, ['A', '1', '2', '4', '8', '15', '30', '60', '125', '250', '500', '1000', 'B', 'T']);
	rana.position.set(-3.1, 6.4, 0.15);
	const tombolRana = silinder(0.32, 0.34, b.perak, -3.1, 7.25, 0.15);
	const kompensasi = dialAtas(b, 0.82, 0.62, ['0', '+1', '+2', '+3', 'C', '-3', '-2', '-1']);
	kompensasi.position.set(-4.95, 6.4, -0.35);
	const drive = dialAtas(b, 0.95, 0.55, ['S', 'CH', 'CL', 'BKT', 'ADV', 'SP', 'MOV']);
	drive.position.set(3.6, 6.4, 0.1);
	const grip = kotak(1.6, 3.6, 0.9, 0.42, b.kulit, -4.6, 2.6, 1.7);
	const evf = kotak(2.0, 1.4, 0.6, 0.35, b.karet, 0.4, 7.05, -1.65);
	const layar = kotak(6.6, 4.0, 0.2, 0.12, b.layar, 0.9, 2.6, -1.66);
	const lug = [-6.0, 6.0].map((x) => {
		const m = new T.Mesh(new T.TorusGeometry(0.32, 0.09, 12, 24), b.perak);
		m.position.set(x, 5.5, 0);
		m.rotation.y = Math.PI / 2;
		return m;
	});
	g.add(p, kacaDepan, dudukan, lensa, rana, tombolRana, kompensasi, drive, grip, evf, layar, ...lug);
	return { obj: g, tag: new T.Vector3(6.0, 5.5, 0) };
}

/** Lensa prime berdiri di atas dudukannya, kaca depan menghadap ke atas. */
function lensa(b: Bahan, fokus = 35) {
	const L = fokus >= 50 ? 5.0 : fokus >= 35 ? 6.0 : 6.6;
	const R = fokus >= 50 ? 3.15 : 3.3;
	const g = grup(
		bubut(
			[
				[1.85, 0],
				[2.25, 0],
				[2.25, 0.3],
				[2.45, 0.32],
				[2.45, 0.6]
			],
			b.perak
		),
		bubut(
			[
				[2.45, 0.6],
				[R - 0.15, 0.75],
				[R, 1.0],
				[R, L * 0.36],
				[R - 0.04, L * 0.38],
				[R - 0.04, L * 0.82],
				[R, L * 0.84],
				[R + 0.12, L],
				[R - 0.25, L + 0.02],
				[R - 0.5, L - 0.25],
				[R - 0.5, L - 0.6],
				[R - 0.56, L - 0.62]
			],
			b.bodi
		)
	);
	const fokusCincin = gerigi(R + 0.07, L * 0.42, 72, 0.08, b.karet);
	fokusCincin.position.y = L * 0.39;
	const kaca = bubut(
		[
			[0, L - 0.32],
			[1.4, L - 0.42],
			[R - 0.95, L - 0.6]
		],
		b.kaca
	);
	const cetak = new T.Mesh(
		new T.RingGeometry(R - 0.95, R - 0.52, 96),
		new T.MeshStandardMaterial({
			map: teksMelingkar([`${fokus}mm`, fokus >= 50 ? '1:1.8' : '1:1.4', 'Ø52', 'DC', 'HSM'], '#0b0b0c', '#c6c8cc', 0.93, 18),
			roughness: 0.45
		})
	);
	cetak.rotation.x = -Math.PI / 2;
	cetak.position.y = L - 0.59;
	const garis = bubut(
		[
			[R + 0.005, L * 0.3],
			[R + 0.005, L * 0.31]
		],
		b.perak
	);
	const kacaBelakang = bubut(
		[
			[0, 0.15],
			[1.5, 0.22]
		],
		b.kaca
	);
	g.add(fokusCincin, kaca, cetak, garis, kacaBelakang);
	return { obj: g, tag: new T.Vector3(R, 0.5, 0) };
}

function gimbalSaku(b: Bahan) {
	const g = grup(kotak(3.4, 10.0, 2.7, 1.1, b.abu, 0, 5.0, 0));
	const layar = kotak(2.7, 3.9, 0.1, 0.3, b.layar, 0, 7.1, 1.36);
	const joystik = silinder(0.36, 0.2, b.logamGelap, 0, 4.2, 1.36, 24);
	joystik.rotation.x = Math.PI / 2;
	const rekam = silinder(0.42, 0.14, b.merah, 0, 3.1, 1.35, 32);
	rekam.rotation.x = Math.PI / 2;
	const leher = kotak(1.5, 1.4, 1.5, 0.4, b.abu, 0, 10.4, 0);
	const garpu = [-1.5, 1.5].map((x) => kotak(0.32, 2.4, 1.1, 0.15, b.abu, x, 11.9, 0));
	const dasarGarpu = kotak(3.3, 0.35, 1.1, 0.15, b.abu, 0, 10.95, 0);
	const kepala = kotak(2.6, 2.4, 2.3, 0.75, b.bodi, 0, 12.4, 0.1);
	const lensaG = silinder(0.82, 0.3, b.logamGelap, 0, 12.4, 1.3);
	lensaG.rotation.x = Math.PI / 2;
	const kacaG = bubut(
		[
			[0, 0.2],
			[0.62, 0]
		],
		b.kaca
	);
	kacaG.rotation.x = Math.PI / 2;
	kacaG.position.set(0, 12.4, 1.45);
	const usb = kotak(0.9, 0.12, 0.35, 0.05, b.karet, 0, 0.02, 0);
	g.add(layar, joystik, rekam, leher, ...garpu, dasarGarpu, kepala, lensaG, kacaG, usb);
	return { obj: g, tag: new T.Vector3(0, 0.6, -1.35) };
}

function micBadan(b: Bahan) {
	const g = grup(kotak(4.4, 4.6, 1.9, 0.5, b.abu, 0, 2.3, 0));
	const jepit = kotak(3.0, 3.6, 0.22, 0.1, b.logamGelap, 0, 2.6, -1.25);
	const jepitAtas = kotak(3.0, 0.3, 0.5, 0.1, b.logamGelap, 0, 4.35, -1.05);
	const jack = silinder(0.3, 0.3, b.perak, 1.4, 4.68, 0, 24);
	const daya = silinder(0.22, 0.2, b.logamGelap, -2.25, 3.0, 0, 20);
	daya.rotation.z = Math.PI / 2;
	g.add(jepit, jepitAtas, jack, daya);
	return g;
}

function micPemancar(b: Bahan) {
	const g = micBadan(b);
	const kisi = new T.Mesh(
		new T.CircleGeometry(1.55, 64),
		new T.MeshStandardMaterial({
			map: kanvas(256, 256, (c) => {
				c.fillStyle = '#1f2023';
				c.fillRect(0, 0, 256, 256);
				c.fillStyle = '#5a5d63';
				for (let y = 8; y < 256; y += 14)
					for (let x = (y / 14) % 2 ? 15 : 8; x < 256; x += 14) {
						c.beginPath();
						c.arc(x, y, 3.2, 0, Math.PI * 2);
						c.fill();
					}
			}),
			roughness: 0.7,
			metalness: 0.4
		})
	);
	kisi.position.set(0, 2.3, 0.96);
	const led = silinder(0.09, 0.05, b.ledHijau, -1.6, 4.1, 0.95, 12);
	led.rotation.x = Math.PI / 2;
	g.add(kisi, led);
	return { obj: g, tag: new T.Vector3(1.4, 4.8, 0) };
}

function micPenerima(b: Bahan) {
	const g = micBadan(b);
	const layar = kanvas(256, 200, (c) => {
		c.fillStyle = '#050607';
		c.fillRect(0, 0, 256, 200);
		c.fillStyle = '#3ddc84';
		[0.82, 0.64].forEach((v, i) => c.fillRect(30 + i * 110, 180 - v * 150, 70, v * 150));
		c.fillStyle = '#e8e8e8';
		c.font = '600 26px "Geist Mono", monospace';
		c.fillText('1', 58, 26);
		c.fillText('2', 168, 26);
	});
	const s = stiker(2.6, 2.0, layar, { emissive: 0xffffff, emissiveMap: layar, emissiveIntensity: 0.9 });
	s.position.set(0, 2.4, 0.96);
	g.add(s);
	return { obj: g, tag: new T.Vector3(1.4, 4.8, 0) };
}

function caseMic(b: Bahan) {
	const g = grup(
		kotak(11.4, 2.4, 6.0, 1.1, b.karet, 0, 1.2, 0),
		kotak(11.4, 1.7, 6.0, 1.1, b.abu, 0, 3.1, 0),
		kotak(11.42, 0.06, 6.02, 0.03, b.logamGelap, 0, 2.38, 0)
	);
	[-0.6, 0, 0.6].forEach((x) => g.add(silinder(0.1, 0.05, b.ledHijau, x, 1.4, 3.01, 12).rotateX(Math.PI / 2)));
	return { obj: g };
}

function tripod(b: Bahan) {
	const g = new T.Group();
	const kepala = new T.Mesh(new T.SphereGeometry(1.0, 40, 24), b.logamGelap);
	kepala.position.y = 9.6;
	const pelat = kotak(3.2, 0.5, 3.2, 0.2, b.karet, 0, 10.7, 0);
	const sekrup = silinder(0.2, 0.4, b.perak, 0, 11.1, 0, 16);
	const leher = silinder(0.75, 1.6, b.logamGelap, 0, 8.4, 0);
	const pusat = silinder(1.15, 1.4, b.bodi, 0, 7.2, 0);
	g.add(kepala, pelat, sekrup, leher, pusat);
	for (let i = 0; i < 3; i++) {
		const a = (i / 3) * Math.PI * 2;
		const kaki = new T.Group();
		const batang = silinder(0.36, 7.6, b.bodi, 0, -3.8, 0, 20);
		const karet = silinder(0.42, 0.8, b.karet, 0, -7.5, 0, 20);
		kaki.add(batang, karet);
		kaki.position.set(Math.cos(a) * 0.9, 7.35, Math.sin(a) * 0.9);
		kaki.rotation.set(0, -a, 0);
		kaki.rotateZ(0.42);
		g.add(kaki);
	}
	return { obj: g, tag: new T.Vector3(0, 7.2, 1.15) };
}

function baterai(b: Bahan) {
	const g = grup(kotak(3.2, 1.85, 4.6, 0.18, b.abu, 0, 0.93, 0));
	const label = stiker(
		2.7,
		3.6,
		kanvas(270, 360, (c) => {
			c.fillStyle = '#26282c';
			c.fillRect(0, 0, 270, 360);
			c.fillStyle = '#d7d8dc';
			c.font = '700 40px "Instrument Sans Variable", sans-serif';
			c.fillText('Li-ion', 24, 70);
			c.font = '500 26px "Geist Mono", monospace';
			c.fillText('7.2V', 24, 130);
			c.fillText('1080mAh', 24, 168);
			c.fillText('7.7Wh', 24, 206);
			c.fillStyle = '#ea580c';
			c.fillRect(24, 300, 222, 8);
		}),
		{ roughness: 0.55 }
	);
	label.rotation.x = -Math.PI / 2;
	label.position.set(0, 1.86, 0.1);
	g.add(label);
	[-0.8, -0.27, 0.27, 0.8].forEach((x) => g.add(kotak(0.28, 0.5, 0.05, 0.02, b.emas, x, 0.9, 2.3)));
	return { obj: g };
}

function charger(b: Bahan) {
	const g = grup(kotak(6.4, 2.0, 8.4, 0.7, b.abu, 0, 1.0, 0));
	const ceruk = kotak(3.6, 0.3, 5.0, 0.15, b.karet, 0, 1.92, 0.6);
	const led = silinder(0.14, 0.06, b.ledHijau, 2.4, 2.0, -3.3, 16);
	const pin = [-0.7, 0.7].map((x) => kotak(0.18, 0.7, 1.4, 0.04, b.perak, x, 2.0, -2.6));
	pin.forEach((p) => (p.rotation.x = -1.2));
	g.add(ceruk, led, ...pin);
	return { obj: g };
}

function kartuSd(b: Bahan) {
	const s = new T.Shape();
	s.moveTo(-1.2, -1.6);
	s.lineTo(1.2, -1.6);
	s.lineTo(1.2, 1.25);
	s.lineTo(0.85, 1.6);
	s.lineTo(-1.2, 1.6);
	s.closePath();
	const geo = new T.ExtrudeGeometry(s, {
		depth: 0.18,
		bevelEnabled: true,
		bevelThickness: 0.02,
		bevelSize: 0.03,
		bevelSegments: 2
	});
	geo.rotateX(-Math.PI / 2);
	const g = grup(new T.Mesh(geo, b.bodi));
	const label = stiker(
		2.2,
		2.3,
		kanvas(220, 230, (c) => {
			const gr = c.createLinearGradient(0, 0, 220, 230);
			gr.addColorStop(0, '#3a3d44');
			gr.addColorStop(1, '#17181b');
			c.fillStyle = gr;
			c.fillRect(0, 0, 220, 230);
			c.fillStyle = '#f1f1f1';
			c.font = '700 64px "Instrument Sans Variable", sans-serif';
			c.fillText('64', 18, 96);
			c.font = '600 30px "Geist Mono", monospace';
			c.fillText('GB', 112, 96);
			c.fillText('V30  U3', 18, 190);
			c.fillStyle = '#ea580c';
			c.fillRect(18, 120, 184, 6);
		}),
		{ roughness: 0.35, metalness: 0.1 }
	);
	label.rotation.x = -Math.PI / 2;
	label.position.set(0, 0.23, 0.15);
	const kunci = kotak(0.12, 0.12, 0.45, 0.03, b.krem, -1.24, 0.09, 0.3);
	g.add(label, kunci);
	return { obj: g };
}

function strap(b: Bahan) {
	const kurva = new T.CatmullRomCurve3(
		[
			[-7, 0.1, -1],
			[-4, 0.1, -3.2],
			[0, 0.1, -3.6],
			[4, 0.1, -2.6],
			[6.2, 0.1, 0],
			[4, 0.1, 2.6],
			[0, 0.1, 3.2],
			[-3.5, 0.1, 2.4],
			[-6.5, 0.1, 3.2]
		].map(([x, y, z]) => new T.Vector3(x, y, z))
	);
	const pita = new T.Shape();
	pita.moveTo(-0.06, -0.6);
	pita.lineTo(0.06, -0.6);
	pita.lineTo(0.06, 0.6);
	pita.lineTo(-0.06, 0.6);
	pita.closePath();
	const g = grup(
		new T.Mesh(new T.ExtrudeGeometry(pita, { steps: 160, extrudePath: kurva, bevelEnabled: false }), b.kain)
	);
	// Ujung kulit dan cincin logam
	[kurva.getPoint(0), kurva.getPoint(1)].forEach((p) => {
		const ujung = kotak(1.6, 0.18, 1.3, 0.08, b.kulit, p.x, 0.12, p.z);
		const cincin = new T.Mesh(new T.TorusGeometry(0.45, 0.07, 10, 24), b.perak);
		cincin.rotation.x = Math.PI / 2;
		cincin.position.set(p.x + (p.x < 0 ? -1.1 : 1.1), 0.08, p.z);
		g.add(ujung, cincin);
	});
	return { obj: g };
}

function tas(b: Bahan, kecil = false) {
	const s = kecil ? 0.55 : 1;
	const g = grup(
		kotak(16 * s, 11 * s, 9 * s, 2.2 * s, b.kain, 0, 5.5 * s, 0),
		kotak(11 * s, 6 * s, 1.4 * s, 1.0 * s, b.kain, 0, 4.2 * s, 4.6 * s),
		kotak(16.1 * s, 0.25 * s, 9.1 * s, 0.1, b.logamGelap, 0, 9.4 * s, 0),
		kotak(9 * s, 0.3 * s, 0.4 * s, 0.1, b.kainOranye, 0, 7.6 * s, 5.35 * s)
	);
	const pegangan = new T.Mesh(new T.TorusGeometry(2.6 * s, 0.32 * s, 12, 32, Math.PI), b.kain);
	pegangan.position.y = 11 * s;
	const tarik = kotak(0.5 * s, 1.0 * s, 0.15 * s, 0.05, b.perak, 4.8 * s, 9.0 * s, 4.55 * s);
	g.add(pegangan, tarik);
	return { obj: g };
}

function tutupDepan(b: Bahan) {
	const g = grup(
		bubut(
			[
				[0, 0.5],
				[2.3, 0.5],
				[2.55, 0.42],
				[2.6, 0.12],
				[2.45, 0],
				[0, 0]
			],
			b.bodi
		)
	);
	const pinggir = gerigi(2.62, 0.3, 80, 0.05, b.karet);
	pinggir.position.y = 0.1;
	const jepit = [-1, 1].map((x) => kotak(0.9, 0.18, 2.0, 0.08, b.logamGelap, x * 1.55, 0.55, 0));
	g.add(pinggir, ...jepit);
	return { obj: g };
}

function tutupBelakang(b: Bahan) {
	const g = grup(
		bubut(
			[
				[0, 1.0],
				[2.3, 1.0],
				[2.4, 0.9],
				[2.4, 0.2],
				[2.55, 0.15],
				[2.55, 0],
				[0, 0]
			],
			b.bodi
		)
	);
	const alur = gerigi(2.42, 0.6, 40, 0.06, b.karet);
	alur.position.y = 0.3;
	g.add(alur);
	return { obj: g };
}

function hood(b: Bahan) {
	const g = grup(
		bubut(
			[
				[2.6, 0],
				[2.78, 0],
				[2.85, 0.6],
				[3.75, 3.2],
				[3.6, 3.22],
				[2.62, 0.6]
			],
			b.dalam
		)
	);
	return { obj: g };
}

function kabel(b: Bahan) {
	const titik: T.Vector3[] = [];
	for (let i = 0; i <= 120; i++) {
		const a = (i / 120) * Math.PI * 6;
		const r = 3.2 + Math.sin(i * 0.31) * 0.25;
		titik.push(new T.Vector3(Math.cos(a) * r, 0.2 + i * 0.004, Math.sin(a) * r));
	}
	titik.push(new T.Vector3(5.8, 0.2, -1.5));
	const kurva = new T.CatmullRomCurve3([new T.Vector3(-5.5, 0.2, 2.4), ...titik]);
	const g = grup(new T.Mesh(new T.TubeGeometry(kurva, 400, 0.17, 10), b.karet));
	const ujung = [kurva.getPoint(0), kurva.getPoint(1)].map((p) => kotak(1.4, 0.45, 0.75, 0.15, b.abu, p.x, 0.25, p.z));
	g.add(...ujung);
	return { obj: g };
}

function penutupGimbal(b: Bahan) {
	const g = grup(kotak(3.8, 4.2, 3.0, 1.0, b.bening, 0, 2.1, 0));
	return { obj: g };
}

function umum(b: Bahan) {
	return { obj: grup(kotak(6, 4, 4, 0.6, b.abu, 0, 2, 0)), tag: new T.Vector3(3, 3.5, 0) };
}

export interface Hasil {
	obj: T.Object3D;
	/** titik ikat label gantung (koordinat lokal) */
	tag?: T.Vector3;
}

export function bangun(benda: Benda, b: Bahan): Hasil {
	const peta: Record<JenisModel, () => Hasil> = {
		kamera: () => kamera(b),
		'kamera-retro': () => kameraRetro(b),
		lensa: () => lensa(b, benda.fokus),
		'gimbal-saku': () => gimbalSaku(b),
		'mic-pemancar': () => micPemancar(b),
		'mic-penerima': () => micPenerima(b),
		'case-mic': () => caseMic(b),
		tripod: () => tripod(b),
		baterai: () => baterai(b),
		charger: () => charger(b),
		'kartu-sd': () => kartuSd(b),
		strap: () => strap(b),
		tas: () => tas(b),
		'tas-kecil': () => tas(b, true),
		'tutup-depan': () => tutupDepan(b),
		'tutup-belakang': () => tutupBelakang(b),
		hood: () => hood(b),
		kabel: () => kabel(b),
		'penutup-gimbal': () => penutupGimbal(b),
		umum: () => umum(b)
	};
	const h = peta[benda.jenis]();
	h.obj.traverse((o) => {
		if ((o as T.Mesh).isMesh) o.castShadow = o.receiveShadow = true;
	});
	h.obj.name = benda.label;
	return h;
}

/**
 * Label gantung oranye berisi kode unit, tergeletak di meja dan terikat tali ke titik `ikat`
 * (koordinat dunia). Motif merek Sewain: setiap unit di rak punya label seperti ini.
 */
export async function labelGantung(kode: string, ikat: T.Vector3, b: Bahan) {
	await document.fonts?.load('600 60px "Geist Mono"').catch(() => undefined);
	const w = 2.2;
	const h = 4.0;
	const s = new T.Shape();
	s.moveTo(-w / 2, -h / 2);
	s.lineTo(w / 2, -h / 2);
	s.lineTo(w / 2, h / 2 - 0.7);
	s.lineTo(w / 2 - 0.7, h / 2);
	s.lineTo(-w / 2 + 0.7, h / 2);
	s.lineTo(-w / 2, h / 2 - 0.7);
	s.closePath();
	const lubang = new T.Path();
	lubang.absarc(0, h / 2 - 0.55, 0.2, 0, Math.PI * 2, true);
	s.holes.push(lubang);
	const geo = new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
	const tekstur = kanvas(220, 400, (c) => {
		c.fillStyle = '#ea580c';
		c.fillRect(0, 0, 220, 400);
		c.fillStyle = '#ffffff';
		c.font = '600 44px "Geist Mono", monospace';
		c.textAlign = 'center';
		c.save();
		c.translate(110, 235);
		c.rotate(-Math.PI / 2);
		c.fillText(kode, 0, 16);
		c.restore();
		c.strokeStyle = 'rgba(255,255,255,0.7)';
		c.lineWidth = 3;
		c.setLineDash([10, 8]);
		c.strokeRect(14, 70, 192, 316);
	});
	// UV ekstrusi mengikuti koordinat bentuk; ubah ke 0..1 supaya tekstur pas satu label.
	const uv = geo.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + w / 2) / w, (uv.getY(i) + h / 2) / h);
	const label = new T.Mesh(geo, [new T.MeshStandardMaterial({ map: tekstur, roughness: 0.75 }), b.kainOranye]);
	label.castShadow = label.receiveShadow = true;
	// Tergeletak di meja, sedikit miring, di depan kanan titik ikat.
	const tempat = new T.Vector3(ikat.x + 2.4, 0.03, ikat.z + 3.2);
	label.rotation.set(-Math.PI / 2, 0, 0.35);
	label.position.copy(tempat);
	const ujungLubang = new T.Vector3(0, h / 2 - 0.55, 0.04).applyEuler(label.rotation).add(tempat);
	const tengah = ikat.clone().lerp(ujungLubang, 0.5);
	tengah.y = Math.max(0.15, Math.min(ikat.y, ujungLubang.y) * 0.4);
	const tali = new T.Mesh(
		new T.TubeGeometry(new T.CatmullRomCurve3([ikat, tengah, ujungLubang]), 40, 0.05, 6),
		b.tali
	);
	tali.castShadow = true;
	return grup(label, tali);
}

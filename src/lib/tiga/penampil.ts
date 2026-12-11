// D09: penampil 3D. Dimuat dinamis oleh Penampil3D.svelte, jadi three.js tidak masuk bundel awal.
// Satu konteks WebGL per penampil, render hanya saat ada perubahan (tidak membakar baterai).
import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Benda } from './jenis';
import { bangun, buatBahan, labelGantung, type Bahan } from './model';
import { tataKnolling } from './tata';

export type ModeTampil = 'satu' | 'isi';

export interface Opsi {
	diamDiTempat: boolean; // prefers-reduced-motion
}

export class Penampil {
	private renderer: T.WebGLRenderer;
	private scene = new T.Scene();
	private kamera = new T.PerspectiveCamera(28, 1, 0.1, 500);
	private kontrol: OrbitControls;
	private bahan: Bahan;
	private isi = new T.Group();
	private bendaObj: T.Object3D[] = [];
	private matahari: T.DirectionalLight;
	private lantai: T.Mesh;
	private raf = 0;
	private diam = 0;
	private awalAnim = 0;
	private ro: ResizeObserver;
	private putarOtomatis = false;
	private sorotan: number | null = null;
	private versi = 0;

	constructor(
		private kanvas: HTMLCanvasElement,
		private opsi: Opsi
	) {
		this.renderer = new T.WebGLRenderer({
			canvas: kanvas,
			antialias: true,
			alpha: true,
			powerPreference: 'high-performance'
		});
		this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		this.renderer.toneMapping = T.ACESFilmicToneMapping;
		this.renderer.toneMappingExposure = 1.05;
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = T.PCFSoftShadowMap;

		const pmrem = new T.PMREMGenerator(this.renderer);
		this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
		pmrem.dispose();

		this.matahari = new T.DirectionalLight(0xffffff, 1.6);
		this.matahari.castShadow = true;
		this.matahari.shadow.mapSize.set(2048, 2048);
		this.matahari.shadow.radius = 6;
		this.matahari.shadow.bias = -0.0004;
		this.scene.add(this.matahari, this.matahari.target, new T.HemisphereLight(0xffffff, 0x404040, 0.35));

		this.lantai = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: 0.24 }));
		this.lantai.rotation.x = -Math.PI / 2;
		this.lantai.receiveShadow = true;
		this.scene.add(this.lantai, this.isi);

		this.bahan = buatBahan();
		this.kontrol = new OrbitControls(this.kamera, kanvas);
		this.kontrol.enableDamping = !opsi.diamDiTempat;
		this.kontrol.dampingFactor = 0.08;
		this.kontrol.enablePan = false;
		this.kontrol.minPolarAngle = 0.12;
		this.kontrol.maxPolarAngle = Math.PI / 2 - 0.06;
		this.kontrol.autoRotateSpeed = 1.4;
		this.kontrol.addEventListener('change', () => this.minta());
		this.kontrol.addEventListener('start', () => this.minta());

		this.ro = new ResizeObserver(() => this.ukur());
		this.ro.observe(kanvas);
		this.ukur();
	}

	private ukur() {
		const { clientWidth: w, clientHeight: h } = this.kanvas;
		if (!w || !h) return;
		this.renderer.setSize(w, h, false);
		this.kamera.aspect = w / h;
		this.kamera.updateProjectionMatrix();
		this.minta();
	}

	/** Minta render; loop berhenti sendiri setelah kontrol diam beberapa frame. */
	private minta() {
		this.diam = 0;
		if (!this.raf) this.raf = requestAnimationFrame(this.langkah);
	}

	// this.raf tetap terisi selama langkah berjalan, jadi event "change" dari kontrol di dalam langkah
	// tidak menjadwalkan frame kedua (tanpa ini jumlah frame berlipat tiap frame).
	private langkah = (t: number) => {
		const berubah = this.kontrol.update();
		let anim = false;
		if (this.awalAnim) {
			// Benda muncul: naik sedikit dan membesar (dimatikan saat reduced motion).
			const p = Math.min(1, (t - this.awalAnim) / 650);
			const e = 1 - (1 - p) ** 3;
			this.isi.scale.setScalar(0.92 + 0.08 * e);
			this.isi.position.y = (1 - e) * -0.6;
			anim = p < 1;
			if (!anim) this.awalAnim = 0;
		}
		for (const [i, o] of this.bendaObj.entries()) {
			const target = this.sorotan === i ? 1.6 : 0;
			const y0 = (o.userData.y0 as number) ?? 0;
			const dy = y0 + target - o.position.y;
			if (Math.abs(dy) > 0.005) {
				o.position.y += this.opsi.diamDiTempat ? dy : dy * 0.18;
				anim = true;
			}
		}
		this.renderer.render(this.scene, this.kamera);
		if (berubah || anim || this.putarOtomatis) this.diam = 0;
		else this.diam++;
		this.raf = this.diam < 20 ? requestAnimationFrame(this.langkah) : 0;
	};

	/** Ganti isi adegan. `kode` memasang label gantung oranye pada benda utama. */
	async tampilkan(benda: Benda[], mode: ModeTampil, kode?: string) {
		const v = ++this.versi;
		this.buang();
		const hasil = benda.map((b) => bangun(b, this.bahan));
		if (mode === 'isi' && hasil.length > 1) {
			const kotak = hasil.map((h) => new T.Box3().setFromObject(h.obj));
			const letak = tataKnolling(
				kotak.map((k) => ({ w: k.max.x - k.min.x, d: k.max.z - k.min.z })),
				1.6
			);
			hasil.forEach((h, i) => {
				const k = kotak[i];
				h.obj.position.set(letak[i].x - (k.min.x + k.max.x) / 2, 0, letak[i].z - (k.min.z + k.max.z) / 2);
			});
		} else if (hasil.length > 1) {
			// Paket: berjajar rapi menghadap depan.
			const lebar = hasil.map((h) => new T.Box3().setFromObject(h.obj)).map((k) => k.max.x - k.min.x);
			let x = -(lebar.reduce((a, b) => a + b, 0) + 3 * (lebar.length - 1)) / 2;
			hasil.forEach((h, i) => {
				h.obj.position.x = x + lebar[i] / 2;
				x += lebar[i] + 3;
			});
		}
		for (const h of hasil) {
			h.obj.userData.y0 = h.obj.position.y;
			this.isi.add(h.obj);
		}
		this.bendaObj = hasil.map((h) => h.obj);
		const utama = hasil.find((h) => h.tag);
		if (kode && utama?.tag && mode === 'satu') {
			const tag = await labelGantung(kode, utama.obj.localToWorld(utama.tag.clone()), this.bahan);
			if (v !== this.versi) return;
			this.isi.add(tag);
		}
		this.bingkai(mode);
		if (!this.opsi.diamDiTempat) this.awalAnim = performance.now();
		this.minta();
	}

	/** Letakkan kamera dan bayangan sesuai ukuran isi. */
	private bingkai(mode: ModeTampil) {
		const kotak = new T.Box3().setFromObject(this.isi);
		const bola = kotak.getBoundingSphere(new T.Sphere());
		const r = Math.max(bola.radius, 2);
		// Bola pembatas harus muat di sumbu yang lebih sempit (di layar potret: lebar).
		const sempit = Math.min(1, this.kamera.aspect);
		const jarak =
			(r / Math.sin(T.MathUtils.degToRad(this.kamera.fov / 2)) / sempit) * (mode === 'isi' ? 0.84 : 0.98);
		const elev = mode === 'isi' ? 1.28 : 0.34;
		const az = mode === 'isi' ? 0.1 : 0.5;
		this.kontrol.target.copy(bola.center);
		this.kamera.position
			.set(Math.sin(az) * Math.cos(elev), Math.sin(elev), Math.cos(az) * Math.cos(elev))
			.multiplyScalar(jarak)
			.add(bola.center);
		this.kamera.near = jarak / 50;
		this.kamera.far = jarak * 10;
		this.kamera.updateProjectionMatrix();
		this.kontrol.minDistance = r * 1.4;
		this.kontrol.maxDistance = jarak * 2.2;
		this.kontrol.saveState();

		this.matahari.position.set(bola.center.x - r * 1.2, r * 3, bola.center.z + r * 1.6);
		this.matahari.target.position.copy(bola.center);
		const s = this.matahari.shadow.camera;
		s.left = s.bottom = -r * 1.6;
		s.right = s.top = r * 1.6;
		s.near = 0.1;
		s.far = r * 8;
		s.updateProjectionMatrix();
	}

	sorot(i: number | null) {
		this.sorotan = i;
		this.minta();
	}

	/** Putar mengelilingi target (derajat, positif = ke kanan). */
	putar(derajat: number) {
		const v = this.kamera.position.clone().sub(this.kontrol.target);
		v.applyAxisAngle(new T.Vector3(0, 1, 0), T.MathUtils.degToRad(-derajat));
		this.kamera.position.copy(this.kontrol.target).add(v);
		this.minta();
	}

	zoom(faktor: number) {
		const v = this.kamera.position.clone().sub(this.kontrol.target);
		const d = T.MathUtils.clamp(v.length() * faktor, this.kontrol.minDistance, this.kontrol.maxDistance);
		this.kamera.position.copy(this.kontrol.target).add(v.setLength(d));
		this.minta();
	}

	aturUlang() {
		this.kontrol.reset();
		this.minta();
	}

	aturPutarOtomatis(ya: boolean) {
		this.putarOtomatis = ya;
		this.kontrol.autoRotate = ya;
		this.minta();
	}

	/** Bayangan lebih pekat di tema gelap supaya benda tetap terasa menapak. */
	aturGelap(gelap: boolean) {
		(this.lantai.material as T.ShadowMaterial).opacity = gelap ? 0.5 : 0.24;
		this.renderer.toneMappingExposure = gelap ? 1.2 : 1.05;
		this.minta();
	}

	private buang() {
		this.isi.traverse((o) => {
			const m = o as T.Mesh;
			if (!m.isMesh) return;
			m.geometry.dispose();
			const mats = Array.isArray(m.material) ? m.material : [m.material];
			const bersama = new Set(Object.values(this.bahan));
			for (const mat of mats) {
				if (bersama.has(mat as never)) continue;
				(mat as T.MeshStandardMaterial).map?.dispose();
				mat.dispose();
			}
		});
		this.isi.clear();
		this.bendaObj = [];
		this.sorotan = null;
	}

	hancurkan() {
		cancelAnimationFrame(this.raf);
		this.ro.disconnect();
		this.buang();
		for (const m of Object.values(this.bahan)) {
			(m as T.MeshStandardMaterial).bumpMap?.dispose();
			m.dispose();
		}
		this.kontrol.dispose();
		this.scene.environment?.dispose();
		this.renderer.dispose();
	}
}

export function webglAda() {
	try {
		const c = document.createElement('canvas');
		return !!(c.getContext('webgl2') || c.getContext('webgl'));
	} catch {
		return false;
	}
}

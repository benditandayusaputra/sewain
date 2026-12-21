// Store data toko di atas repositori localStorage.
import type { Konteks } from '$lib/domain/aturan';
import { kabarToko } from '$lib/domain/pengingat';
import type { DataToko, Permintaan } from '$lib/domain/types';
import { GalatSimpan, KUNCI, buatRepo, penyimpananBrowser, type Repo } from '$lib/data/repo';
import { beritahu } from '$lib/notifikasi';
import { teksKabar } from '$lib/tampil';
import { toast } from './toast.svelte';

let repoCache: Repo | null = null;
export const repo = () => (repoCache ??= buatRepo(penyimpananBrowser()));

let timer: ReturnType<typeof setInterval> | null = null;

class TokoStore {
	data = $state<DataToko | null>(null);
	/** (M9) booking penyewa untuk toko ini, dari kunci terpisah */
	permintaan = $state<Permintaan[]>([]);
	/** jam nyata, diperbarui tiap 30 detik untuk toko non-demo */
	#detak = $state(Date.now());

	get demo() {
		return !!this.data?.toko.demo;
	}

	/** Waktu "sekarang" untuk semua aturan. Mode contoh membekukan jam di 18.55. */
	get sekarang(): number {
		const d = this.data?.toko.demo;
		return d ? Date.parse(d.tanggal) : this.#detak;
	}

	get konteks(): Konteks {
		const d = this.data!;
		return {
			units: d.units,
			paket: d.paket,
			tiket: d.tiket,
			servis: d.servis,
			permintaan: this.permintaan,
			sekarang: this.sekarang,
			toleransiMenit: d.toko.toleransiMenit
		};
	}

	muat(id: string): boolean {
		try {
			this.data = repo().muatToko(id);
			this.permintaan = repo().muatPermintaan(id);
		} catch (e) {
			toast.tampil(e instanceof Error ? e.message : 'Data toko tidak bisa dibaca.', 'galat');
			this.data = null;
		}
		timer ??= setInterval(() => (this.#detak = Date.now()), 30_000);
		return !!this.data;
	}

	/** Pasang data baru utuh (daftar toko, reset contoh). `permintaan` diisi hanya saat reset contoh. */
	pasang(d: DataToko, permintaan?: Permintaan[]): boolean {
		try {
			repo().simpanToko(d);
			if (permintaan) repo().simpanPermintaan(d.toko.id, permintaan);
			this.data = d;
			this.permintaan = permintaan ?? repo().muatPermintaan(d.toko.id);
			return true;
		} catch (e) {
			toast.tampil(e instanceof GalatSimpan ? e.message : 'Data gagal disimpan.', 'galat');
			return false;
		}
	}

	/**
	 * Ubah data lewat draf. Kalau penyimpanan gagal (misalnya kuota penuh), perubahan dibatalkan dan
	 * pesannya tampil, jadi layar tidak pernah menampilkan data yang tidak tersimpan.
	 */
	ubah(fn: (d: DataToko) => void): boolean {
		if (!this.data) return false;
		// Mulai dari isi penyimpanan terbaru: tab lain bisa saja sudah mengubahnya (M9, baca-ubah-simpan).
		let draf: DataToko | null = null;
		try {
			draf = repo().muatToko(this.data.toko.id);
		} catch {
			// data tersimpan tidak terbaca: pakai yang ada di layar
		}
		draf ??= $state.snapshot(this.data) as DataToko;
		fn(draf);
		return this.pasang(draf);
	}

	/** (M9) Ubah booking toko ini dengan pola baca, ubah, simpan. Gagal simpan tampil sebagai pesan. */
	ubahPermintaan(fn: (p: Permintaan[]) => void): boolean {
		if (!this.data) return false;
		try {
			this.permintaan = repo().ubahPermintaan(this.data.toko.id, fn);
			return true;
		} catch (e) {
			toast.tampil(e instanceof GalatSimpan ? e.message : 'Data gagal disimpan.', 'galat');
			return false;
		}
	}

	nama = (pelangganId: string) => this.data?.pelanggan.find((p) => p.id === pelangganId)?.nama ?? 'Pelanggan';
	unit = (id: string | undefined) => this.data?.units.find((u) => u.id === id);
	paket = (id: string | undefined) => this.data?.paket.find((p) => p.id === id);
	pelanggan = (id: string) => this.data?.pelanggan.find((p) => p.id === id);
	tiket = (nomor: string) => this.data?.tiket.find((t) => t.nomor === nomor);

	/** (M9) Tab lain mengubah data toko ini atau booking-nya: muat ulang, umumkan booking yang baru masuk. */
	segarkan(kunci: string) {
		const id = this.data?.toko.id;
		if (!id) return;
		try {
			if (kunci === KUNCI.toko(id)) this.data = repo().muatToko(id) ?? this.data;
		} catch {
			// data dari tab lain tidak terbaca: tetap pakai yang ada
		}
		if (kunci !== KUNCI.permintaan(id)) return;
		const lama = new Set(kabarToko(this.permintaan, this.sekarang, 0).map((k) => k.id));
		this.permintaan = repo().muatPermintaan(id);
		for (const k of kabarToko(this.permintaan, this.sekarang, 0)
			.filter((x) => !lama.has(x.id))
			.slice(0, 2)) {
			toast.tampil(teksKabar(k), 'info');
			beritahu(teksKabar(k));
		}
	}

	kosongkan() {
		this.data = null;
		this.permintaan = [];
	}
}

export const toko = new TokoStore();

if (typeof window !== 'undefined') window.addEventListener('storage', (e) => e.key && toko.segarkan(e.key));

// Store data toko di atas repositori localStorage.
import type { Konteks } from '$lib/domain/aturan';
import type { DataToko } from '$lib/domain/types';
import { GalatSimpan, buatRepo, penyimpananBrowser, type Repo } from '$lib/data/repo';
import { toast } from './toast.svelte';

let repoCache: Repo | null = null;
export const repo = () => (repoCache ??= buatRepo(penyimpananBrowser()));

let timer: ReturnType<typeof setInterval> | null = null;

class TokoStore {
	data = $state<DataToko | null>(null);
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
			sekarang: this.sekarang,
			toleransiMenit: d.toko.toleransiMenit
		};
	}

	muat(id: string): boolean {
		try {
			this.data = repo().muatToko(id);
		} catch (e) {
			toast.tampil(e instanceof Error ? e.message : 'Data toko tidak bisa dibaca.', 'galat');
			this.data = null;
		}
		timer ??= setInterval(() => (this.#detak = Date.now()), 30_000);
		return !!this.data;
	}

	/** Pasang data baru utuh (daftar toko, reset contoh). */
	pasang(d: DataToko): boolean {
		try {
			repo().simpanToko(d);
			this.data = d;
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
		const draf = $state.snapshot(this.data) as DataToko;
		fn(draf);
		return this.pasang(draf);
	}

	nama = (pelangganId: string) => this.data?.pelanggan.find((p) => p.id === pelangganId)?.nama ?? 'Pelanggan';
	unit = (id: string | undefined) => this.data?.units.find((u) => u.id === id);
	paket = (id: string | undefined) => this.data?.paket.find((p) => p.id === id);
	pelanggan = (id: string) => this.data?.pelanggan.find((p) => p.id === id);
	tiket = (nomor: string) => this.data?.tiket.find((t) => t.nomor === nomor);

	kosongkan() {
		this.data = null;
	}
}

export const toko = new TokoStore();

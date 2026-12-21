// Sesi masuk. Autentikasi hanya simulasi di browser: kata sandi disimpan sebagai hash SHA-256
// lewat Web Crypto. Ini demo, bukan keamanan sungguhan (lihat README).
// M9: dua peran. `akun` untuk toko (pemilik, petugas), `penyewa` untuk penyewa; satu tab memegang satu
// peran. Sesi tab dibaca lebih dulu daripada sesi yang diingat, jadi tab toko dan tab penyewa bisa
// terbuka bersamaan di satu browser.
import type { Akun, AkunPenyewa, DataToko } from '$lib/domain/types';
import { GalatSimpan, KUNCI } from '$lib/data/repo';
import { AKUN_DEMO, AKUN_PENYEWA_DEMO, TOKO_DEMO_ID, buatDataContoh } from '$lib/data/seed';
import { penyewa } from './penyewa.svelte';
import { toast } from './toast.svelte';
import { repo, toko } from './toko.svelte';

export async function hashSandi(sandi: string): Promise<string> {
	const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sandi));
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Login dibandingkan tanpa spasi dan huruf besar; nomor 08 dan +62 dianggap sama. */
export const normalLogin = (s: string) => {
	const x = s.trim().toLowerCase().replace(/[\s-]/g, '');
	return x.startsWith('+62')
		? `0${x.slice(3)}`
		: x.startsWith('62') && /^\d+$/.test(x)
			? `0${x.slice(2)}`
			: x;
};

const bacaSesi = (): string | null => {
	try {
		return sessionStorage.getItem(KUNCI.sesi) ?? localStorage.getItem(KUNCI.sesi);
	} catch {
		return null;
	}
};

const penyewaContoh = (id: string) => AKUN_PENYEWA_DEMO.find((a) => a.id === id);

class Sesi {
	akun = $state<Akun | null>(null);
	penyewa = $state<AkunPenyewa | null>(null);
	siap = $state(false);

	/** Pulihkan sesi dari penyimpanan saat aplikasi dibuka. */
	pulihkan() {
		const id = bacaSesi();
		const akun = id
			? (repo()
					.daftarAkun()
					.find((a) => a.id === id) ?? null)
			: null;
		if (akun && toko.muat(akun.tokoId)) this.akun = akun;
		else if (akun?.id === AKUN_DEMO.id) this.#isiContoh(akun);
		else if (id) {
			const p = this.#cariPenyewa((a) => a.id === id);
			if (p && (!penyewaContoh(p.id) || this.#pastikanContoh())) this.#jadiPenyewa(p);
		}
		// Kunci sesi ke tab ini, supaya tab lain yang masuk dengan akun berbeda tidak mengubahnya.
		if (id && (this.akun || this.penyewa))
			try {
				sessionStorage.setItem(KUNCI.sesi, id);
			} catch {
				// abaikan
			}
		this.siap = true;
	}

	#simpanSesi(id: string, ingat: boolean) {
		try {
			// Tab ini selalu memegang sesinya sendiri; "ingat" juga menjadi sesi bawaan tab baru.
			sessionStorage.setItem(KUNCI.sesi, id);
			if (ingat) localStorage.setItem(KUNCI.sesi, id);
			else localStorage.removeItem(KUNCI.sesi);
		} catch {
			// Tanpa penyimpanan, sesi hanya hidup selama tab terbuka.
		}
	}

	#daftarkanAkun(akun: Akun) {
		const semua = repo()
			.daftarAkun()
			.filter((a) => a.id !== akun.id);
		repo().simpanAkun([...semua, akun]);
	}

	#daftarkanPenyewa(akun: AkunPenyewa) {
		const semua = repo()
			.daftarAkunPenyewa()
			.filter((a) => a.id !== akun.id);
		repo().simpanAkunPenyewa([...semua, akun]);
	}

	/**
	 * Akun penyewa contoh (selalu dari seed, supaya salinan lama di browser tidak memakai kata sandi lama),
	 * atau akun penyewa yang terdaftar di browser ini.
	 */
	#cariPenyewa(cocok: (a: AkunPenyewa) => boolean) {
		return AKUN_PENYEWA_DEMO.find(cocok) ?? repo().daftarAkunPenyewa().find(cocok);
	}

	#isiContoh(akun: Akun) {
		const { data, permintaan } = buatDataContoh();
		if (!toko.pasang(data, permintaan)) return false;
		this.#jadiToko(akun);
		return true;
	}

	/** Penyewa contoh butuh toko contoh. Data yang sudah ada tidak direset (tab toko mungkin sedang memakainya). */
	#pastikanContoh(): boolean {
		try {
			if (repo().muatToko(TOKO_DEMO_ID)) return true;
		} catch {
			// data contoh rusak: isi ulang di bawah
		}
		const { data, permintaan } = buatDataContoh();
		try {
			repo().simpanToko(data);
			repo().simpanPermintaan(data.toko.id, permintaan);
			return true;
		} catch (e) {
			toast.tampil(e instanceof GalatSimpan ? e.message : 'Data contoh gagal disimpan.', 'galat');
			return false;
		}
	}

	#jadiToko(akun: Akun) {
		this.penyewa = null;
		penyewa.kosongkan();
		this.akun = akun;
	}

	#jadiPenyewa(akun: AkunPenyewa) {
		this.akun = null;
		toko.kosongkan();
		this.penyewa = akun;
		penyewa.muat(akun);
	}

	/** "Coba dengan data contoh": selalu mulai dari data contoh yang segar. */
	masukContoh(): boolean {
		try {
			this.#daftarkanAkun(AKUN_DEMO);
		} catch {
			// Kalau gagal tersimpan, data contoh tetap bisa dipakai di sesi ini.
		}
		if (!this.#isiContoh(AKUN_DEMO)) return false;
		this.#simpanSesi(AKUN_DEMO.id, true);
		return true;
	}

	/** (M9) "Coba sebagai penyewa": masuk sebagai Dimas (atau penyewa contoh lain) tanpa kata sandi. */
	masukPenyewaContoh(id = 'p-dimas'): boolean {
		const akun = penyewaContoh(id);
		if (!akun || !this.#pastikanContoh()) return false;
		try {
			this.#daftarkanPenyewa(akun);
		} catch {
			// tetap bisa dipakai di sesi ini
		}
		this.#jadiPenyewa(akun);
		this.#simpanSesi(akun.id, true);
		return true;
	}

	resetContoh(): boolean {
		return this.akun ? this.#isiContoh(this.akun) : false;
	}

	async masuk(login: string, sandi: string, ingat: boolean): Promise<'ok' | 'tidak-ada' | 'sandi-salah'> {
		const n = normalLogin(login);
		const akun = repo()
			.daftarAkun()
			.find((a) => normalLogin(a.login) === n);
		const demo = n === normalLogin(AKUN_DEMO.login);
		if (!akun && !demo) return this.#masukPenyewa(n, sandi, ingat);
		const target = akun ?? AKUN_DEMO;
		if ((await hashSandi(sandi)) !== target.sandiHash) return 'sandi-salah';
		if (demo && !akun) this.#daftarkanAkun(AKUN_DEMO);
		if (!toko.muat(target.tokoId) && !(demo && this.#isiContoh(target))) return 'tidak-ada';
		this.#jadiToko(target);
		this.#simpanSesi(target.id, ingat);
		return 'ok';
	}

	async #masukPenyewa(n: string, sandi: string, ingat: boolean): Promise<'ok' | 'tidak-ada' | 'sandi-salah'> {
		const akun = this.#cariPenyewa((a) => normalLogin(a.login) === n);
		if (!akun) return 'tidak-ada';
		if ((await hashSandi(sandi)) !== akun.sandiHash) return 'sandi-salah';
		if (penyewaContoh(akun.id)) {
			if (!this.#pastikanContoh()) return 'tidak-ada';
			this.#daftarkanPenyewa(akun);
		}
		this.#jadiPenyewa(akun);
		this.#simpanSesi(akun.id, ingat);
		return 'ok';
	}

	loginTerpakai(login: string) {
		const n = normalLogin(login);
		return (
			n === normalLogin(AKUN_DEMO.login) ||
			repo()
				.daftarAkun()
				.some((a) => normalLogin(a.login) === n) ||
			!!this.#cariPenyewa((a) => normalLogin(a.login) === n)
		);
	}

	async daftar(data: DataToko, akun: Omit<Akun, 'sandiHash'>, sandi: string): Promise<boolean> {
		const lengkap: Akun = { ...akun, sandiHash: await hashSandi(sandi) };
		if (!toko.pasang(data)) return false;
		try {
			this.#daftarkanAkun(lengkap);
		} catch {
			return false;
		}
		this.#jadiToko(lengkap);
		this.#simpanSesi(lengkap.id, true);
		return true;
	}

	/** (M9) Daftar sebagai penyewa: login dengan nomor WA, supaya tiket di toko langsung terhubung. */
	async daftarPenyewa(isian: { nama: string; wa: string }, sandi: string): Promise<boolean> {
		const akun: AkunPenyewa = {
			id: `p-${Date.now().toString(36)}`,
			nama: isian.nama.trim(),
			login: normalLogin(isian.wa),
			wa: isian.wa.trim(),
			peran: 'penyewa',
			sandiHash: await hashSandi(sandi)
		};
		try {
			this.#daftarkanPenyewa(akun);
		} catch (e) {
			toast.tampil(e instanceof GalatSimpan ? e.message : 'Akun gagal disimpan.', 'galat');
			return false;
		}
		this.#jadiPenyewa(akun);
		this.#simpanSesi(akun.id, true);
		return true;
	}

	keluar() {
		try {
			localStorage.removeItem(KUNCI.sesi);
			sessionStorage.removeItem(KUNCI.sesi);
		} catch {
			// abaikan
		}
		this.akun = null;
		this.penyewa = null;
		toko.kosongkan();
		penyewa.kosongkan();
	}
}

export const sesi = new Sesi();

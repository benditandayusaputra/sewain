// Sesi masuk. Autentikasi hanya simulasi di browser: kata sandi disimpan sebagai hash SHA-256
// lewat Web Crypto. Ini demo, bukan keamanan sungguhan (lihat README).
import type { Akun, DataToko } from '$lib/domain/types';
import { KUNCI } from '$lib/data/repo';
import { AKUN_DEMO, buatDataContoh } from '$lib/data/seed';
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
		return localStorage.getItem(KUNCI.sesi) ?? sessionStorage.getItem(KUNCI.sesi);
	} catch {
		return null;
	}
};

class Sesi {
	akun = $state<Akun | null>(null);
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
		this.siap = true;
	}

	#simpanSesi(id: string, ingat: boolean) {
		try {
			(ingat ? localStorage : sessionStorage).setItem(KUNCI.sesi, id);
			(ingat ? sessionStorage : localStorage).removeItem(KUNCI.sesi);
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

	#isiContoh(akun: Akun) {
		const { data, permintaan } = buatDataContoh();
		if (!toko.pasang(data, permintaan)) return false;
		this.akun = akun;
		return true;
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

	resetContoh(): boolean {
		return this.akun ? this.#isiContoh(this.akun) : false;
	}

	async masuk(login: string, sandi: string, ingat: boolean): Promise<'ok' | 'tidak-ada' | 'sandi-salah'> {
		const akun = repo()
			.daftarAkun()
			.find((a) => normalLogin(a.login) === normalLogin(login));
		const demo = normalLogin(login) === normalLogin(AKUN_DEMO.login);
		if (!akun && !demo) return 'tidak-ada';
		const target = akun ?? AKUN_DEMO;
		if ((await hashSandi(sandi)) !== target.sandiHash) return 'sandi-salah';
		if (demo && !akun) this.#daftarkanAkun(AKUN_DEMO);
		if (!toko.muat(target.tokoId) && !(demo && this.#isiContoh(target))) return 'tidak-ada';
		this.akun = target;
		this.#simpanSesi(target.id, ingat);
		return 'ok';
	}

	loginTerpakai(login: string) {
		const n = normalLogin(login);
		return (
			n === normalLogin(AKUN_DEMO.login) ||
			repo()
				.daftarAkun()
				.some((a) => normalLogin(a.login) === n)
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
		this.akun = lengkap;
		this.#simpanSesi(lengkap.id, true);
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
		toko.kosongkan();
	}
}

export const sesi = new Sesi();

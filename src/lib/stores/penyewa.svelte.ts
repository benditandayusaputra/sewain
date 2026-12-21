// M9: data yang dilihat penyewa. Toko di browser ini hanya dibaca; yang ditulis penyewa hanya booking
// (lewat repo.ubahPermintaan) dan tanda kabar dilihat. Tab lain yang mengubah data memicu muat ulang.
import { KUNCI } from '$lib/data/repo';
import { TOKO_DEMO_ID } from '$lib/data/seed';
import { kabarPenyewa, type Kabar } from '$lib/domain/pengingat';
import { tiketPenyewa } from '$lib/domain/permintaan';
import type { AkunPenyewa, DataToko, Permintaan, Tiket } from '$lib/domain/types';
import { ms } from '$lib/domain/waktu';
import { beritahu } from '$lib/notifikasi';
import { teksKabar } from '$lib/tampil';
import { toast } from './toast.svelte';
import { repo } from './toko.svelte';

export interface TokoPenyewa {
	data: DataToko;
	permintaan: Permintaan[];
}

function bacaSemuaToko(): TokoPenyewa[] {
	const ids = new Set([
		TOKO_DEMO_ID,
		...repo()
			.daftarAkun()
			.map((a) => a.tokoId)
	]);
	const hasil: TokoPenyewa[] = [];
	for (const id of ids) {
		try {
			const data = repo().muatToko(id);
			if (data) hasil.push({ data, permintaan: repo().muatPermintaan(id) });
		} catch {
			// toko dengan data rusak dilewati, yang lain tetap tampil
		}
	}
	return hasil;
}

let timer: ReturnType<typeof setInterval> | null = null;

class PenyewaStore {
	akun = $state<AkunPenyewa | null>(null);
	toko = $state<TokoPenyewa[]>([]);
	dilihat = $state<Set<string>>(new Set());
	#detak = $state(Date.now());

	/** Sama dengan toko: kalau ada toko contoh, jam dibekukan di jam demonya. */
	get sekarang(): number {
		const demo = this.toko.find((t) => t.data.toko.demo)?.data.toko.demo;
		return demo ? Date.parse(demo.tanggal) : this.#detak;
	}

	/** Kabar dari semua toko, terbaru dulu. */
	get kabar(): Kabar[] {
		const a = this.akun;
		if (!a) return [];
		return this.toko
			.flatMap((t) =>
				kabarPenyewa(
					a,
					{ ...t.data, toleransiMenit: t.data.toko.toleransiMenit },
					t.permintaan,
					this.sekarang,
					this.dilihat
				)
			)
			.sort((x, y) => y.pada - x.pada);
	}

	/** Tiket milik penyewa ini di semua toko, terbaru dulu. */
	get sewa(): { t: Tiket; toko: TokoPenyewa }[] {
		const a = this.akun;
		if (!a) return [];
		return this.toko
			.flatMap((toko) => tiketPenyewa(a.wa, toko.data).map((t) => ({ t, toko })))
			.sort((x, y) => ms(y.t.ambil) - ms(x.t.ambil));
	}

	/** Booking milik penyewa ini di semua toko, terbaru dulu. */
	get booking(): { p: Permintaan; toko: TokoPenyewa }[] {
		const a = this.akun;
		if (!a) return [];
		return this.toko
			.flatMap((toko) => toko.permintaan.filter((p) => p.akunPenyewaId === a.id).map((p) => ({ p, toko })))
			.sort((x, y) => ms(y.p.dibuatPada) - ms(x.p.dibuatPada));
	}

	/** Cari tiket (SW-...) atau booking (BK-...) milik penyewa ini. Milik orang lain tidak pernah ditemukan. */
	cari(kode: string) {
		const t = this.sewa.find((x) => x.t.nomor === kode);
		if (t) return { jenis: 'tiket' as const, ...t };
		const p = this.booking.find((x) => x.p.kode === kode);
		return p ? { jenis: 'booking' as const, ...p } : null;
	}

	tokoDari = (id: string) => this.toko.find((t) => t.data.toko.id === id);

	/** Setelah tab ini sendiri menulis (booking, batal): muat ulang tanpa toast. */
	muatUlang() {
		this.toko = bacaSemuaToko();
	}

	/** Kabar dibuka: semua kabar sampai sekarang dianggap sudah dibaca. */
	tandaiDilihat() {
		if (!this.akun) return;
		this.dilihat = new Set([...this.dilihat, ...this.kabar.map((k) => k.id)]);
		try {
			repo().simpanDilihat(this.akun.id, this.dilihat);
		} catch {
			// tanda baca tidak penting untuk disimpan
		}
	}

	muat(akun: AkunPenyewa) {
		this.akun = akun;
		this.toko = bacaSemuaToko();
		this.dilihat = repo().muatDilihat(akun.id);
		timer ??= setInterval(() => (this.#detak = Date.now()), 30_000);
	}

	/** Muat ulang setelah tab lain mengubah data; kabar yang baru muncul diumumkan lewat toast. */
	segarkan() {
		if (!this.akun) return;
		const lama = new Set(this.kabar.map((k) => k.id));
		this.toko = bacaSemuaToko();
		const baru = this.kabar.filter((k) => !lama.has(k.id)).slice(0, 2);
		for (const k of baru) beritahu(teksKabar(k));
		for (const k of baru)
			toast.tampil(
				teksKabar(k),
				k.jenis === 'telat' ? 'galat' : k.jenis === 'booking-ditolak' ? 'info' : 'ok'
			);
	}

	kosongkan() {
		this.akun = null;
		this.toko = [];
	}
}

export const penyewa = new PenyewaStore();

if (typeof window !== 'undefined')
	window.addEventListener('storage', (e) => {
		if (e.key?.startsWith('sewain:toko:') || e.key?.startsWith('sewain:permintaan:')) penyewa.segarkan();
		else if (penyewa.akun && e.key === KUNCI.dilihat(penyewa.akun.id))
			penyewa.dilihat = repo().muatDilihat(penyewa.akun.id);
	});

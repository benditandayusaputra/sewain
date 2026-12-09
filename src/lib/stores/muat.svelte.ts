// Muat awal (MOTION.md bagian 5): skeleton tampil minimal 300 ms dan maksimal 700 ms, hanya di muat
// pertama per sesi (setelah masuk, setelah reset data contoh, atau saat tab baru dibuka).
const KUNCI = 'sewain:muat-awal';
export const MIN_MS = 300;
export const MAKS_MS = 700;

class MuatAwal {
	aktif = $state(false);
	#timer: ReturnType<typeof setTimeout> | null = null;

	/** Tampilkan skeleton; `siap` selesai saat data sudah terbaca. */
	picu(siap: Promise<unknown> = Promise.resolve()) {
		this.aktif = true;
		const mulai = performance.now();
		if (this.#timer) clearTimeout(this.#timer);
		const selesai = () => {
			this.aktif = false;
			this.#timer = null;
		};
		const batas = setTimeout(selesai, MAKS_MS);
		siap.finally(() => {
			const sisa = Math.max(0, MIN_MS - (performance.now() - mulai));
			clearTimeout(batas);
			this.#timer = setTimeout(selesai, Math.min(sisa, MAKS_MS));
		});
		try {
			sessionStorage.setItem(KUNCI, '1');
		} catch {
			// abaikan
		}
	}

	/** Dipanggil saat aplikasi dibuka: skeleton hanya kalau belum pernah di sesi tab ini. */
	picuSekaliPerSesi() {
		try {
			if (sessionStorage.getItem(KUNCI)) return;
		} catch {
			return;
		}
		this.picu();
	}
}

export const muat = new MuatAwal();

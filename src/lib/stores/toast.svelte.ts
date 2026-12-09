// Toast umpan balik (A17). Ditampilkan di wilayah aria-live oleh komponen Toaster.
export interface Toast {
	id: number;
	teks: string;
	jenis: 'info' | 'ok' | 'galat';
}

let n = 0;

class Toaster {
	daftar = $state<Toast[]>([]);

	tampil(teks: string, jenis: Toast['jenis'] = 'info', lama = 4000) {
		const id = ++n;
		this.daftar = [...this.daftar.slice(-2), { id, teks, jenis }];
		// Galat tetap tampil sampai ditutup supaya sempat dibaca.
		if (jenis !== 'galat') setTimeout(() => this.tutup(id), lama);
		return id;
	}

	tutup(id: number) {
		this.daftar = this.daftar.filter((t) => t.id !== id);
	}
}

export const toast = new Toaster();

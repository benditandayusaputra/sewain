// T04: tema Sistem / Terang / Gelap. Skrip inline di app.html memasang tema sebelum render pertama;
// mode "sistem" tidak memasang data-theme sehingga CSS media query langsung mengikuti perubahan OS.
export type PilihanTema = 'sistem' | 'terang' | 'gelap';
const KUNCI = 'sewain:tema';
const KE_ATRIBUT = { terang: 'light', gelap: 'dark' } as const;

function awal(): PilihanTema {
	try {
		const v = localStorage.getItem(KUNCI);
		return v === 'light' ? 'terang' : v === 'dark' ? 'gelap' : 'sistem';
	} catch {
		return 'sistem';
	}
}

class Tema {
	pilihan = $state<PilihanTema>(typeof window === 'undefined' ? 'sistem' : awal());

	atur(p: PilihanTema) {
		this.pilihan = p;
		const root = document.documentElement;
		try {
			if (p === 'sistem') localStorage.removeItem(KUNCI);
			else localStorage.setItem(KUNCI, KE_ATRIBUT[p]);
		} catch {
			// Tema tetap berlaku untuk sesi ini meski tidak tersimpan.
		}
		if (p === 'sistem') delete root.dataset.theme;
		else root.dataset.theme = KE_ATRIBUT[p];
	}

	/** Putar Sistem, Terang, Gelap (tombol ikon di HP). */
	putar() {
		this.atur(this.pilihan === 'sistem' ? 'terang' : this.pilihan === 'terang' ? 'gelap' : 'sistem');
	}

	get label() {
		return { sistem: 'ikut sistem', terang: 'terang', gelap: 'gelap' }[this.pilihan];
	}
}

export const tema = new Tema();

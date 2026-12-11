// T04 + D02: tema dua sumbu. Mode (Sistem/Terang/Gelap) dan gaya (Meja/Studio/Kaca/Kontras).
// Skrip inline di app.html memasang keduanya sebelum render pertama. Mode "sistem" tidak memasang
// data-theme sehingga color-scheme dan light-dark() di tokens.css langsung mengikuti OS.
export type PilihanTema = 'sistem' | 'terang' | 'gelap';
export type Gaya = 'meja' | 'studio' | 'kaca' | 'kontras';

const KUNCI = 'sewain:tema';
const KUNCI_GAYA = 'sewain:gaya';
const KE_ATRIBUT = { terang: 'light', gelap: 'dark' } as const;

export const DAFTAR_GAYA: { id: Gaya; nama: string; ket: string }[] = [
	{ id: 'meja', nama: 'Meja', ket: 'Kertas hangat dan tinta, bawaan Sewain' },
	{ id: 'studio', nama: 'Studio', ket: 'Grafit dingin dengan kuning sinyal' },
	{ id: 'kaca', nama: 'Kaca', ket: 'Kaca cair tembus pandang, melayang di atas wallpaper' },
	{ id: 'kontras', nama: 'Kontras', ket: 'Kontras tinggi, garis tegas, tanpa transparansi' }
];

function baca<T extends string>(kunci: string, sah: readonly T[], awal: T): T {
	try {
		const v = localStorage.getItem(kunci) as T | null;
		return v && sah.includes(v) ? v : awal;
	} catch {
		return awal;
	}
}

function simpan(kunci: string, nilai: string | null) {
	try {
		if (nilai === null) localStorage.removeItem(kunci);
		else localStorage.setItem(kunci, nilai);
	} catch {
		// Tetap berlaku untuk sesi ini meski tidak tersimpan.
	}
}

/** Samakan warna bilah browser HP dengan latar tema yang sedang aktif. */
function warnaBilah() {
	const bg = getComputedStyle(document.documentElement).backgroundColor;
	for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.setAttribute('content', bg);
}

class Tema {
	pilihan = $state<PilihanTema>(
		typeof window === 'undefined'
			? 'sistem'
			: ({ light: 'terang', dark: 'gelap', sistem: 'sistem' } as const)[
					baca(KUNCI, ['light', 'dark', 'sistem'] as const, 'sistem')
				]
	);
	gaya = $state<Gaya>(
		typeof window === 'undefined'
			? 'meja'
			: baca(KUNCI_GAYA, ['meja', 'studio', 'kaca', 'kontras'] as const, 'meja')
	);

	atur(p: PilihanTema) {
		this.pilihan = p;
		const root = document.documentElement;
		simpan(KUNCI, p === 'sistem' ? null : KE_ATRIBUT[p]);
		if (p === 'sistem') delete root.dataset.theme;
		else root.dataset.theme = KE_ATRIBUT[p];
		warnaBilah();
	}

	aturGaya(g: Gaya) {
		this.gaya = g;
		const root = document.documentElement;
		simpan(KUNCI_GAYA, g === 'meja' ? null : g);
		if (g === 'meja') delete root.dataset.gaya;
		else root.dataset.gaya = g;
		warnaBilah();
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

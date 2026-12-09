import { tick } from 'svelte';
import { getar } from '$lib/motion';

let ditekan = false;
if (typeof document !== 'undefined') {
	document.addEventListener('pointerdown', () => (ditekan = true), true);
	document.addEventListener('pointerup', () => setTimeout(() => (ditekan = false), 0), true);
}

/**
 * Jalankan validasi blur. Kalau blur terjadi karena pointer menekan elemen lain, tunda sampai klik
 * selesai: pesan error yang muncul menggeser tata letak dan bisa membuat klik itu meleset.
 */
export function saatBlur(fn: () => void) {
	if (!ditekan) return fn();
	let sudah = false;
	const jalan = () => {
		if (sudah) return;
		sudah = true;
		setTimeout(fn, 0);
	};
	document.addEventListener('click', jalan, { once: true });
	setTimeout(jalan, 500);
}

/**
 * A16: setelah submit gagal, field error bergetar dan fokus pindah ke field error pertama.
 * `urutan` adalah id field sesuai urutan tampil.
 */
export async function fokusGalatPertama(galat: Record<string, string | null>, urutan: string[]) {
	await tick();
	const salah = urutan.filter((id) => galat[id]);
	for (const id of salah) getar(document.querySelector(`[data-field="${id}"]`));
	const pertama = salah[0];
	if (!pertama) return;
	const el =
		document.getElementById(pertama) ??
		document.querySelector<HTMLElement>(`[data-field="${pertama}"] input`);
	el?.focus();
}

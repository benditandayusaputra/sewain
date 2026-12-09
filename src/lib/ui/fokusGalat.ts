import { tick } from 'svelte';
import { getar } from '$lib/motion';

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

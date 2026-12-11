// D09: tata letak "isi tas" (knolling): benda dijajarkan per baris di atas meja, yang besar dulu,
// tiap baris rata tengah, dan seluruh susunan berpusat di titik nol. Murni supaya bisa diuji.

export interface Tapak {
	/** lebar (sumbu x) */
	w: number;
	/** kedalaman (sumbu z) */
	d: number;
}
export interface Letak {
	x: number;
	z: number;
}

/** Kembalikan posisi pusat tiap tapak (urutan sama dengan masukan). */
export function tataKnolling(tapak: Tapak[], celah = 1.2): Letak[] {
	if (!tapak.length) return [];
	const luas = tapak.reduce((s, t) => s + (t.w + celah) * (t.d + celah), 0);
	const lebarMaks = Math.max(Math.sqrt(luas) * 1.35, ...tapak.map((t) => t.w));
	// Urut dari yang paling besar, tapi stabil untuk ukuran sama (baterai 1 dan 2 tetap berdampingan).
	const urut = tapak.map((t, i) => ({ ...t, i })).sort((a, b) => b.w * b.d - a.w * a.d || a.i - b.i);

	const baris: { isi: typeof urut; w: number; d: number }[] = [];
	for (const t of urut) {
		const akhir = baris.at(-1);
		if (akhir && akhir.w + celah + t.w <= lebarMaks) {
			akhir.isi.push(t);
			akhir.w += celah + t.w;
			akhir.d = Math.max(akhir.d, t.d);
		} else baris.push({ isi: [t], w: t.w, d: t.d });
	}

	const tinggi = baris.reduce((s, b) => s + b.d, 0) + celah * (baris.length - 1);
	const hasil: Letak[] = new Array(tapak.length);
	let z = -tinggi / 2;
	for (const b of baris) {
		let x = -b.w / 2;
		for (const t of b.isi) {
			hasil[t.i] = { x: x + t.w / 2, z: z + b.d / 2 };
			x += t.w + celah;
		}
		z += b.d + celah;
	}
	return hasil;
}

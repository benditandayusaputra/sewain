// MOTION.md bagian 2
export const dur = { instan: 0.12, cepat: 0.2, sedang: 0.32, lambat: 0.5 } as const;
export const ease = {
	keluar: 'power2.out', // elemen masuk ke layar
	masuk: 'power2.in', // elemen keluar dari layar
	geser: 'power3.inOut', // pindah posisi (Flip)
	stempel: 'back.out(2.2)', // cap LUNAS, stempel
	pegas: 'elastic.out(1, 0.55)' // label gantung berayun
} as const;
/** jeda antar item daftar, maksimal 8 item yang dianimasikan */
export const stagger = 0.04;
export const MAKS_STAGGER = 8;

import type { NamaIkon } from './ui/Ikon.svelte';

export interface ItemNav {
	href: string;
	label: string;
	ikon: NamaIkon;
	/** awalan path lain yang juga dianggap aktif */
	juga?: string[];
	/** awalan path yang tidak dianggap aktif walaupun di bawah href */
	kecuali?: string[];
}

/** Navigasi bawah HP: 4 menu. Tiket baru dibuat dari katalog Barang. */
export const NAV_BAWAH: ItemNav[] = [
	{ href: '/hari-ini', label: 'Hari ini', ikon: 'meja', juga: ['/terima', '/serahkan', '/tiket'] },
	{ href: '/jadwal', label: 'Jadwal', ikon: 'jadwal', juga: ['/kalender'] },
	{ href: '/barang', label: 'Barang', ikon: 'barang', juga: ['/rak', '/servis'] },
	{ href: '/modal', label: 'Modal', ikon: 'modal', juga: ['/denda', '/pelanggan'] }
];

/** (M9) Navigasi penyewa: 3 menu. */
export const NAV_PENYEWA: ItemNav[] = [
	{ href: '/sewa', label: 'Sewaku', ikon: 'tiket', kecuali: ['/sewa/cari', '/sewa/toko', '/sewa/kabar'] },
	{ href: '/sewa/cari', label: 'Cari barang', ikon: 'cari', juga: ['/sewa/toko'] },
	{ href: '/sewa/kabar', label: 'Kabar', ikon: 'lonceng' }
];

export const RAK_LABEL: Record<string, string> = {
	kamera: 'Kamera',
	lensa: 'Lensa',
	'audio-gimbal': 'Audio & gimbal',
	paket: 'Paket'
};

const di = (p: string, path: string) => path === p || path.startsWith(`${p}/`);
export const aktifDi = (item: ItemNav, path: string) =>
	[item.href, ...(item.juga ?? [])].some((p) => di(p, path)) &&
	!(item.kecuali ?? []).some((p) => di(p, path));

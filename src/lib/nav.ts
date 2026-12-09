import type { NamaIkon } from './ui/Ikon.svelte';

export interface ItemNav {
	href: string;
	label: string;
	ikon: NamaIkon;
	/** awalan path lain yang juga dianggap aktif */
	juga?: string[];
}

/** Navigasi bawah HP: 4 menu. Tiket baru dibuat dari katalog Barang. */
export const NAV_BAWAH: ItemNav[] = [
	{ href: '/hari-ini', label: 'Hari ini', ikon: 'meja', juga: ['/terima', '/serahkan', '/tiket'] },
	{ href: '/jadwal', label: 'Jadwal', ikon: 'jadwal', juga: ['/kalender'] },
	{ href: '/barang', label: 'Barang', ikon: 'barang', juga: ['/rak', '/servis'] },
	{ href: '/modal', label: 'Modal', ikon: 'modal', juga: ['/denda', '/pelanggan'] }
];

export const RAK_LABEL: Record<string, string> = {
	kamera: 'Kamera',
	lensa: 'Lensa',
	'audio-gimbal': 'Audio & gimbal',
	paket: 'Paket'
};

export const aktifDi = (item: ItemNav, path: string) =>
	[item.href, ...(item.juga ?? [])].some((p) => path === p || path.startsWith(`${p}/`));

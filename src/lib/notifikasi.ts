// M9: notifikasi browser untuk kabar baru, hanya saat tab Sewain terbuka di belakang. Tanpa server push,
// jadi tidak ada notifikasi saat aplikasi tertutup (untuk itu ada berkas kalender). Izin diminta lewat tombol.

export const notifikasiDidukung = () => typeof window !== 'undefined' && 'Notification' in window;

export const izinNotifikasi = (): NotificationPermission | 'tidak-didukung' =>
	notifikasiDidukung() ? Notification.permission : 'tidak-didukung';

export async function mintaIzinNotifikasi() {
	if (!notifikasiDidukung()) return 'tidak-didukung' as const;
	return Notification.requestPermission();
}

/** Tampilkan notifikasi kalau diizinkan dan tab sedang tidak dilihat (kalau dilihat, toast sudah cukup). */
export function beritahu(isi: string) {
	if (!notifikasiDidukung() || Notification.permission !== 'granted' || !document.hidden) return;
	try {
		new Notification('Sewain', { body: isi, icon: '/logo/sewain-app-icon-192.png', tag: isi });
	} catch {
		// Chrome Android hanya mengizinkan notifikasi lewat service worker; toast tetap tampil.
	}
}

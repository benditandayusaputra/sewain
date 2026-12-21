// Model data PRD bagian 8. Tambahan kecil ditandai "(tambahan)".

export type ID = string;
/** integer, tanpa desimal */
export type Rupiah = number;
export type ISODateTime = string;

export type KategoriToko = 'kamera' | 'camping' | 'kostum' | 'lainnya';

export interface Toko {
	id: ID;
	nama: string;
	area: string;
	kategori: KategoriToko[];
	pemilik: string;
	wa: string;
	/** "08.00" */
	jamBuka: string;
	/** "21.00" */
	jamTutup: string;
	dendaPerJam: Rupiah;
	toleransiMenit: number;
	/** (tambahan) toko contoh: jam dibekukan di tanggal ini pukul 18.55 */
	demo?: { tanggal: ISODateTime };
}

export interface Akun {
	id: ID;
	tokoId: ID;
	nama: string;
	/** email atau WA */
	login: string;
	peran: 'pemilik' | 'petugas';
	/** (tambahan) hash SHA-256 heksadesimal, hanya simulasi di browser */
	sandiHash: string;
}

/** (M9) Akun penyewa: tidak terikat satu toko, dicocokkan ke pelanggan toko lewat nomor WA. */
export interface AkunPenyewa {
	id: ID;
	nama: string;
	/** email atau WA */
	login: string;
	wa: string;
	peran: 'penyewa';
	sandiHash: string;
}

export interface Komponen {
	id: ID;
	nama: string;
	jumlah: number;
	hargaGanti: Rupiah;
	/** (tambahan) thumbnail komponen */
	foto?: string;
}

export type Rak = 'kamera' | 'lensa' | 'audio-gimbal' | 'paket' | (string & {});

export interface Unit {
	id: ID;
	/** CAM-02 */
	kode: string;
	nama: string;
	/** (tambahan) nama ringkas untuk baris dan label, misalnya "X-T30 #1" */
	namaPendek?: string;
	rak: Rak;
	tarifHarian: Rupiah;
	hargaBeli: Rupiah;
	tanggalBeli: string;
	komponen: Komponen[];
	foto: string[];
	status: 'aktif' | 'servis' | 'nonaktif';
}

export interface Paket {
	id: ID;
	/** PKT-01 */
	kode: string;
	nama: string;
	unitIds: ID[];
	tarifHarian: Rupiah;
	foto: string[];
	/** (tambahan) isi paket yang bukan unit, misalnya tripod */
	komponen?: Komponen[];
}

export interface Pelanggan {
	id: ID;
	nama: string;
	wa: string;
	catatan?: string;
}

export type JenisJaminan = 'KTP' | 'KTM' | 'SIM' | 'lainnya';

export interface Jaminan {
	jenis: JenisJaminan;
	atasNama: string;
	dikembalikanPada?: ISODateTime;
}

export interface CekKomponen {
	komponenId: ID;
	jumlahAda: number;
}

export interface Kondisi {
	foto: string[];
	catatan?: string;
	komponen: CekKomponen[];
	dicatatPada: ISODateTime;
	olehAkunId: ID;
}

export type JenisBaris = 'sewa' | 'telat' | 'ganti' | 'rusak' | 'diskon';

export interface BarisTagihan {
	jenis: JenisBaris;
	label: string;
	jumlah: Rupiah;
	/** (tambahan) unitId atau paketId untuk baris sewa, dipakai balik modal */
	ref?: ID;
}

export type MetodeBayar = 'tunai' | 'transfer' | 'qris';

export interface Pembayaran {
	jumlah: Rupiah;
	pada: ISODateTime;
	metode: MetodeBayar;
}

export interface ItemTiket {
	unitId?: ID;
	paketId?: ID;
}

export type StatusSimpan = 'dipesan' | 'di-luar' | 'selesai' | 'batal';
/** Status yang ditampilkan: "telat" dihitung, tidak disimpan. */
export type StatusTiket = StatusSimpan | 'telat';

export interface Tiket {
	id: ID;
	/** SW-1207 */
	nomor: string;
	pelangganId: ID;
	item: ItemTiket[];
	ambil: ISODateTime;
	janjiBalik: ISODateTime;
	status: StatusSimpan;
	jaminan: Jaminan;
	kondisiKeluar?: Kondisi;
	kondisiKembali?: Kondisi;
	kembaliPada?: ISODateTime;
	tagihan: BarisTagihan[];
	pembayaran: Pembayaran[];
	/** (M9) tiket ini lahir dari booking penyewa */
	permintaanId?: ID;
}

export type StatusPermintaanSimpan = 'menunggu' | 'diterima' | 'ditolak' | 'dibatalkan';
/** "kedaluwarsa" dihitung (masih menunggu saat jam ambil lewat), tidak disimpan. */
export type StatusPermintaan = StatusPermintaanSimpan | 'kedaluwarsa';

/** (M9) Booking dari penyewa. Disimpan di kunci terpisah per toko, bukan di DataToko. */
export interface Permintaan {
	id: ID;
	/** BK-0001 */
	kode: string;
	tokoId: ID;
	akunPenyewaId: ID;
	nama: string;
	wa: string;
	item: ItemTiket[];
	ambil: ISODateTime;
	janjiBalik: ISODateTime;
	jaminan: JenisJaminan;
	catatan?: string;
	status: StatusPermintaanSimpan;
	alasanTolak?: string;
	tiketId?: ID;
	dibuatPada: ISODateTime;
	/** waktu status berubah dari menunggu (diterima, ditolak, atau dibatalkan) */
	ditanggapiPada?: ISODateTime;
}

export interface Servis {
	id: ID;
	unitId: ID;
	mulai: string;
	selesai?: string;
	catatan: string;
	biaya?: Rupiah;
}

/** Semua data satu toko, disimpan sebagai satu kunci localStorage. */
export interface DataToko {
	versi: number;
	toko: Toko;
	units: Unit[];
	paket: Paket[];
	pelanggan: Pelanggan[];
	tiket: Tiket[];
	servis: Servis[];
}

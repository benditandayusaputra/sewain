// Data contoh PRD bagian 9, dibuat relatif terhadap hari ini dengan jam demo 18.55.
// Riwayat lama disusun supaya angka di layar sama dengan export desain:
// pemakaian rak 68% minggu ini (54% minggu lalu) dan balik modal per unit sesuai tabel PRD.
import { barisSewa, hariSewa, tarifTiket } from '$lib/domain/aturan';
import type {
	Akun,
	AkunPenyewa,
	DataToko,
	JenisJaminan,
	Komponen,
	MetodeBayar,
	Paket,
	Pelanggan,
	Permintaan,
	Tiket,
	Unit
} from '$lib/domain/types';
import { hariKe, iso, pada } from '$lib/domain/waktu';

export const VERSI_SKEMA = 1;
export const JAM_DEMO = '18.55';
export const TOKO_DEMO_ID = 't-rana';
export const AKUN_DEMO: Akun = {
	id: 'a-demo',
	tokoId: TOKO_DEMO_ID,
	nama: 'Arif Setiawan',
	login: 'demo@ranakamera.id',
	peran: 'pemilik',
	// SHA-256 dari kata sandi akun demo. Kata sandinya hanya dikirim lewat kanal resmi lomba.
	sandiHash: 'eebd8cf3f02309a8f22d577e5cd0beabbcbaef67f046df789166c93a71d13870'
};

/**
 * (M9) Akun penyewa contoh. Yang disimpan hanya SHA-256 kata sandinya; kata sandi dikirim ke juri lewat kanal
 * resmi bersama akun toko. Nomor WA sama dengan pelanggan Rana Kamera, jadi tiketnya langsung terlihat.
 */
const SANDI_PENYEWA = '569318260fbe1a117c17a1ab7e238abe1cc96b6f8c4c4e049ba2426bb0aa6cac';
export const AKUN_PENYEWA_DEMO: AkunPenyewa[] = [
	{
		id: 'p-dimas',
		nama: 'Dimas',
		login: '081298765432',
		wa: '081298765432',
		peran: 'penyewa',
		sandiHash: SANDI_PENYEWA
	},
	{
		id: 'p-rara',
		nama: 'Rara Anindita',
		login: '081390001234',
		wa: '081390001234',
		peran: 'penyewa',
		sandiHash: SANDI_PENYEWA
	}
];

/** Foto "kembali" yang sudah disiapkan untuk demo terima barang. */
export const FOTO_KEMBALI_CONTOH: Record<string, string> = {
	'SW-1207': '/foto/kondisi/sw-1207-kembali.webp'
};

const k = (id: string, nama: string, jumlah: number, hargaGanti: number, foto?: string): Komponen => ({
	id,
	nama,
	jumlah,
	hargaGanti,
	...(foto ? { foto } : {})
});

const fotoUnit = (kode: string) => [1, 2, 3].map((i) => `/foto/unit/${kode.toLowerCase()}-${i}.webp`);

function komponenSony(p: string): Komponen[] {
	return [
		k(`${p}-bodi`, 'Bodi kamera', 1, 9_000_000),
		k(`${p}-baterai`, 'Baterai NP-FW50', 2, 75_000, '/foto/komponen/baterai-np-fw50.webp'),
		k(`${p}-charger`, 'Charger baterai', 1, 150_000, '/foto/komponen/charger-baterai.webp'),
		k(`${p}-sd`, 'SanDisk 64 GB', 1, 120_000, '/foto/komponen/kartu-sd-64gb.webp'),
		k(`${p}-strap`, 'Strap', 1, 60_000, '/foto/komponen/strap-kamera.webp'),
		k(`${p}-tas`, 'Tas Lowepro hitam', 1, 250_000, '/foto/komponen/tas-kamera.webp')
	];
}

function komponenFuji(p: string): Komponen[] {
	return [
		k(`${p}-bodi`, 'Bodi kamera', 1, 9_500_000),
		k(`${p}-baterai`, 'Baterai NP-W126S', 2, 95_000, '/foto/komponen/baterai-np-fw50.webp'),
		k(`${p}-charger`, 'Charger baterai', 1, 150_000, '/foto/komponen/charger-baterai.webp'),
		k(`${p}-sd`, 'SanDisk 64 GB', 1, 120_000, '/foto/komponen/kartu-sd-64gb.webp'),
		k(`${p}-strap`, 'Strap', 1, 60_000, '/foto/komponen/strap-kamera.webp')
	];
}

interface SpecUnit {
	id: string;
	kode: string;
	nama: string;
	namaPendek: string;
	rak: Unit['rak'];
	tarif: number;
	/** harga beli kira-kira; harga akhir disesuaikan supaya persen balik modal tepat */
	hargaKira: number;
	persen: number;
	komponen: Komponen[];
}

const SPEC_UNIT: SpecUnit[] = [
	{
		id: 'u-cam-01',
		kode: 'CAM-01',
		nama: 'Sony A6400 #1',
		namaPendek: 'A6400 #1',
		rak: 'kamera',
		tarif: 85_000,
		hargaKira: 9_800_000,
		persen: 71,
		komponen: komponenSony('cam01')
	},
	{
		id: 'u-cam-02',
		kode: 'CAM-02',
		nama: 'Sony A6400 #2',
		namaPendek: 'A6400 #2',
		rak: 'kamera',
		tarif: 85_000,
		hargaKira: 9_800_000,
		persen: 84,
		komponen: komponenSony('cam02')
	},
	{
		id: 'u-cam-03',
		kode: 'CAM-03',
		nama: 'Fujifilm X-T30 #1',
		namaPendek: 'X-T30 #1',
		rak: 'kamera',
		tarif: 90_000,
		hargaKira: 10_500_000,
		persen: 62,
		komponen: komponenFuji('cam03')
	},
	{
		id: 'u-cam-04',
		kode: 'CAM-04',
		nama: 'Fujifilm X-T30 #2',
		namaPendek: 'X-T30 #2',
		rak: 'kamera',
		tarif: 90_000,
		hargaKira: 10_500_000,
		persen: 38,
		komponen: komponenFuji('cam04')
	},
	{
		id: 'u-lns-01',
		kode: 'LNS-01',
		nama: 'Sigma 30mm f1.4',
		namaPendek: 'Sigma 30mm',
		rak: 'lensa',
		tarif: 45_000,
		hargaKira: 4_200_000,
		persen: 55,
		komponen: [
			k('lns01-lensa', 'Lensa', 1, 4_000_000),
			k('lns01-tutup-d', 'Tutup depan', 1, 50_000),
			k('lns01-tutup-b', 'Tutup belakang', 1, 50_000),
			k('lns01-hood', 'Lens hood', 1, 90_000)
		]
	},
	{
		id: 'u-lns-02',
		kode: 'LNS-02',
		nama: 'Lensa 50mm f1.8',
		namaPendek: 'Lensa 50mm',
		rak: 'lensa',
		tarif: 30_000,
		hargaKira: 1_650_000,
		persen: 91,
		komponen: [
			k('lns02-lensa', 'Lensa', 1, 1_500_000),
			k('lns02-tutup-d', 'Tutup depan', 1, 40_000),
			k('lns02-tutup-b', 'Tutup belakang', 1, 40_000)
		]
	},
	{
		id: 'u-gmb-01',
		kode: 'GMB-01',
		nama: 'DJI Osmo Pocket 3',
		namaPendek: 'Osmo Pocket 3',
		rak: 'audio-gimbal',
		tarif: 120_000,
		hargaKira: 7_600_000,
		persen: 47,
		komponen: [
			k('gmb01-unit', 'Osmo Pocket 3', 1, 7_000_000),
			k('gmb01-kabel', 'Kabel USB-C', 1, 50_000),
			k('gmb01-cover', 'Penutup pelindung', 1, 100_000),
			k('gmb01-tas', 'Tas kecil', 1, 120_000)
		]
	},
	{
		id: 'u-aud-01',
		kode: 'AUD-01',
		nama: 'Rode Wireless GO',
		namaPendek: 'Rode Wireless GO',
		rak: 'audio-gimbal',
		tarif: 60_000,
		hargaKira: 3_900_000,
		persen: 22,
		komponen: [
			k('aud01-tx', 'Pemancar', 2, 1_200_000),
			k('aud01-rx', 'Penerima', 1, 1_200_000),
			k('aud01-kabel', 'Kabel TRS', 1, 80_000),
			k('aud01-case', 'Case pengisi', 1, 400_000)
		]
	}
];

const PAKET_VLOG: Paket = {
	id: 'p-pkt-01',
	kode: 'PKT-01',
	nama: 'Paket Vlog',
	unitIds: ['u-gmb-01', 'u-aud-01'],
	tarifHarian: 230_000,
	foto: fotoUnit('PKT-01'),
	komponen: [k('pkt01-tripod', 'Tripod mini', 1, 150_000, '/foto/komponen/tripod-mini.webp')]
};

const PELANGGAN_UTAMA: Pelanggan[] = [
	{
		id: 'c-dimas',
		nama: 'Dimas',
		wa: '081298765432',
		catatan: 'Langganan yang sering telat. Ingatkan jam balik lewat WA.'
	},
	{ id: 'c-salsa', nama: 'Mbak Salsa', wa: '085711223344' },
	{ id: 'c-teguh', nama: 'Teguh', wa: '081377889900' },
	{
		id: 'c-rizky',
		nama: 'Rizky',
		wa: '082144556677',
		catatan: 'Videografer nikahan, sering sewa kamera + lensa sekaligus.'
	},
	{ id: 'c-ayu', nama: 'Ayu', wa: '089612340987' },
	{ id: 'c-kevin', nama: 'Kevin', wa: '081255501234' },
	{ id: 'c-bayu', nama: 'Bayu', wa: '087866554433' },
	{ id: 'c-nadia', nama: 'Nadia', wa: '081911223355' },
	{
		id: 'c-lumen',
		nama: 'Studio Lumen',
		wa: '02153667788',
		catatan: 'Studio foto produk. Bayar lewat transfer.'
	},
	{ id: 'c-fajar', nama: 'Fajar', wa: '085600112233' },
	{ id: 'c-rara', nama: 'Rara Anindita', wa: '081390001234', catatan: 'Booking lewat aplikasi penyewa.' }
];

const NAMA_RIWAYAT = [
	'Andi',
	'Bella',
	'Citra',
	'Dewi',
	'Eko',
	'Fikri',
	'Gita',
	'Hana',
	'Irfan',
	'Joko',
	'Kirana',
	'Laras',
	'Maya',
	'Nanda',
	'Oki',
	'Putri',
	'Raka',
	'Sinta',
	'Tono',
	'Vina',
	'Wulan',
	'Yoga',
	'Zahra'
];

/** Riwayat 14 hari terakhir [unit/paket, hari mulai, hari akhir] relatif H. */
const RIWAYAT_DEKAT: [string, number, number][] = [
	// minggu ini (H-6 sampai H), bersama tiket aktif = 38 hari-unit
	['u-cam-01', -6, -3],
	['u-cam-02', -6, -4],
	['u-cam-03', -5, -3],
	['u-cam-04', -6, -6],
	['u-cam-04', -4, -2],
	['u-lns-01', -6, -4],
	['u-lns-02', -5, -2],
	['p-pkt-01', -4, -3],
	['u-aud-01', -1, -1],
	// minggu lalu (H-13 sampai H-7) = 30 hari-unit
	['u-cam-01', -12, -8],
	['u-cam-02', -13, -11],
	['u-cam-02', -9, -7],
	['u-cam-03', -11, -8],
	['u-cam-04', -10, -9],
	['u-lns-01', -12, -10],
	['u-lns-02', -13, -11],
	['u-lns-02', -8, -7],
	['u-gmb-01', -10, -8],
	['u-aud-01', -9, -8]
];

const POLA_HARI = [3, 2, 4, 2, 3, 5, 2, 3];
const POLA_JEDA = [2, 1, 3, 1, 2];
const METODE: MetodeBayar[] = ['tunai', 'transfer', 'qris'];
const JAMINAN: JenisJaminan[] = ['KTP', 'KTM', 'SIM'];

export interface HasilSeed {
	data: DataToko;
	akun: Akun;
	/** (M9) booking penyewa, disimpan di kunci terpisah */
	permintaan: Permintaan[];
}

/** Buat data contoh. `sekarang` hanya menentukan tanggal H; jamnya selalu 18.55. */
export function buatDataContoh(sekarang: number = Date.now()): HasilSeed {
	const H = hariKe(sekarang);
	const t = (off: number, jam: string) => iso(pada(H + off, jam));
	const units: Unit[] = SPEC_UNIT.map((s) => ({
		id: s.id,
		kode: s.kode,
		nama: s.nama,
		namaPendek: s.namaPendek,
		rak: s.rak,
		tarifHarian: s.tarif,
		hargaBeli: s.hargaKira,
		tanggalBeli: t(-420, '10.00').slice(0, 10),
		komponen: s.komponen,
		foto: fotoUnit(s.kode),
		status: 'aktif'
	}));
	const paket = [PAKET_VLOG];
	const pelanggan: Pelanggan[] = [...PELANGGAN_UTAMA];
	const cariUnit = (id: string) => units.find((u) => u.id === id)!;

	const semuaKomponen = (item: Tiket['item']) =>
		item.flatMap((it) =>
			it.paketId
				? [...PAKET_VLOG.unitIds.flatMap((u) => cariUnit(u).komponen), ...(PAKET_VLOG.komponen ?? [])]
				: cariUnit(it.unitId!).komponen
		);
	const kondisiLengkap = (item: Tiket['item'], pada: string, foto: string[] = [], catatan?: string) => ({
		foto,
		...(catatan ? { catatan } : {}),
		komponen: semuaKomponen(item).map((x) => ({ komponenId: x.id, jumlahAda: x.jumlah })),
		dicatatPada: pada,
		olehAkunId: AKUN_DEMO.id
	});

	interface Draf {
		nomor: string;
		pelangganId: string;
		item: Tiket['item'];
		ambil: string;
		janjiBalik: string;
		status: Tiket['status'];
		jaminan: JenisJaminan;
		dp?: number;
		lunas?: boolean;
		foto?: string[];
		catatanKeluar?: string;
	}
	const jadikan = (d: Draf): Tiket => {
		const hari = hariSewa(d.ambil, d.janjiBalik);
		const tagihan = barisSewa(d.item, hari, units, paket);
		const total = tarifTiket(d, units, paket) * hari;
		const nama = pelanggan.find((p) => p.id === d.pelangganId)!.nama;
		return {
			id: `t-${d.nomor.toLowerCase()}`,
			nomor: d.nomor,
			pelangganId: d.pelangganId,
			item: d.item,
			ambil: d.ambil,
			janjiBalik: d.janjiBalik,
			status: d.status,
			jaminan: { jenis: d.jaminan, atasNama: nama },
			...(d.status === 'di-luar'
				? { kondisiKeluar: kondisiLengkap(d.item, d.ambil, d.foto, d.catatanKeluar) }
				: {}),
			tagihan,
			pembayaran: d.lunas
				? [{ jumlah: total, pada: d.ambil, metode: 'tunai' }]
				: d.dp
					? [{ jumlah: d.dp, pada: t(-1, '15.20'), metode: 'transfer' }]
					: []
		};
	};

	const aktif: Tiket[] = (
		[
			{
				nomor: 'SW-1207',
				pelangganId: 'c-dimas',
				item: [{ unitId: 'u-cam-02' }],
				ambil: t(-2, '10.02'),
				janjiBalik: t(0, '16.45'),
				status: 'di-luar',
				jaminan: 'KTP',
				lunas: true,
				foto: ['/foto/kondisi/sw-1207-keluar.webp'],
				catatanKeluar: 'Bodi mulus, layar tanpa goresan.'
			},
			{
				nomor: 'SW-1208',
				pelangganId: 'c-salsa',
				item: [{ unitId: 'u-cam-03' }],
				ambil: t(-1, '13.10'),
				janjiBalik: t(0, '19.30'),
				status: 'di-luar',
				jaminan: 'KTM',
				lunas: true
			},
			{
				nomor: 'SW-1209',
				pelangganId: 'c-teguh',
				item: [{ unitId: 'u-gmb-01' }],
				ambil: t(-1, '15.40'),
				janjiBalik: t(0, '20.15'),
				status: 'di-luar',
				jaminan: 'KTP',
				lunas: true
			},
			{
				nomor: 'SW-1210',
				pelangganId: 'c-rizky',
				item: [{ unitId: 'u-cam-01' }, { unitId: 'u-lns-01' }],
				ambil: t(-1, '09.30'),
				janjiBalik: t(3, '09.00'),
				status: 'di-luar',
				jaminan: 'SIM',
				dp: 300_000
			},
			{
				nomor: 'SW-1211',
				pelangganId: 'c-ayu',
				item: [{ unitId: 'u-lns-02' }],
				ambil: t(0, '19.00'),
				janjiBalik: t(2, '10.00'),
				status: 'dipesan',
				jaminan: 'KTM',
				dp: 30_000
			},
			{
				nomor: 'SW-1212',
				pelangganId: 'c-kevin',
				item: [{ unitId: 'u-cam-03' }],
				ambil: t(2, '10.00'),
				janjiBalik: t(5, '17.00'),
				status: 'dipesan',
				jaminan: 'KTP'
			},
			{
				nomor: 'SW-1213',
				pelangganId: 'c-bayu',
				item: [{ unitId: 'u-cam-02' }],
				ambil: t(3, '10.00'),
				janjiBalik: t(5, '17.00'),
				status: 'dipesan',
				jaminan: 'KTP',
				dp: 50_000
			},
			{
				nomor: 'SW-1214',
				pelangganId: 'c-nadia',
				item: [{ unitId: 'u-cam-01' }],
				ambil: t(5, '10.00'),
				janjiBalik: t(8, '17.00'),
				status: 'dipesan',
				jaminan: 'KTP'
			},
			{
				nomor: 'SW-1215',
				pelangganId: 'c-nadia',
				item: [{ paketId: 'p-pkt-01' }],
				ambil: t(7, '10.00'),
				janjiBalik: t(8, '17.00'),
				status: 'dipesan',
				jaminan: 'KTP'
			},
			{
				nomor: 'SW-1216',
				pelangganId: 'c-lumen',
				item: [{ unitId: 'u-cam-04' }],
				ambil: t(6, '10.00'),
				janjiBalik: t(9, '17.00'),
				status: 'dipesan',
				jaminan: 'lainnya',
				dp: 100_000
			},
			{
				nomor: 'SW-1217',
				pelangganId: 'c-fajar',
				item: [{ unitId: 'u-lns-02' }],
				ambil: t(9, '10.00'),
				janjiBalik: t(10, '10.00'),
				status: 'dipesan',
				jaminan: 'KTM'
			}
		] as Draf[]
	).map(jadikan);

	// ---------- Riwayat (tiket selesai) ----------
	const riwayat: {
		item: Tiket['item'];
		ambil: string;
		janji: string;
		telatMenit?: number;
		pelangganId?: string;
	}[] = [];
	for (const [ref, a, b] of RIWAYAT_DEKAT) {
		const item = ref.startsWith('p-') ? [{ paketId: ref }] : [{ unitId: ref }];
		riwayat.push({ item, ambil: t(a, '10.00'), janji: a === b ? t(b, '20.00') : t(b, '17.00') });
	}

	// Pendapatan yang sudah ada per unit (tiket aktif + riwayat dekat), lalu sisa hari dari riwayat lama.
	const pendapatanAda = (uid: string) => {
		let s = 0;
		const hitung = (item: Tiket['item'], hari: number) => {
			for (const it of item) {
				if (it.unitId === uid) s += hari * cariUnit(uid).tarifHarian;
				if (it.paketId && PAKET_VLOG.unitIds.includes(uid)) {
					const jumlahTarif = PAKET_VLOG.unitIds.reduce((x, id) => x + cariUnit(id).tarifHarian, 0);
					s += (hari * PAKET_VLOG.tarifHarian * cariUnit(uid).tarifHarian) / jumlahTarif;
				}
			}
		};
		for (const x of aktif.filter((x) => x.status === 'di-luar'))
			hitung(x.item, hariSewa(x.ambil, x.janjiBalik));
		for (const r of riwayat) hitung(r.item, hariSewa(r.ambil, r.janji));
		return s;
	};

	let urut = 0;
	for (const s of SPEC_UNIT) {
		const ada = pendapatanAda(s.id);
		let sisaHari = Math.max(0, Math.round(((s.persen / 100) * s.hargaKira - ada) / s.tarif));
		const pendapatanAkhir = ada + sisaHari * s.tarif;
		// Harga beli dibulatkan ke 50 ribu supaya persen akhir tetap sesuai tabel.
		cariUnit(s.id).hargaBeli = Math.round(pendapatanAkhir / (s.persen / 100) / 50_000) * 50_000;
		let akhir = -15;
		let i = 0;
		while (sisaHari > 0) {
			const hari = Math.min(POLA_HARI[(i + urut) % POLA_HARI.length], sisaHari);
			const telat = (i + urut) % 9 === 4;
			riwayat.push({
				item: [{ unitId: s.id }],
				ambil: t(akhir - hari, '10.00'),
				janji: t(akhir, '17.00'),
				...(telat ? { telatMenit: 95 + ((i * 37) % 120), pelangganId: i % 2 ? 'c-dimas' : undefined } : {})
			});
			sisaHari -= hari;
			akhir -= hari + POLA_JEDA[(i + urut) % POLA_JEDA.length];
			i++;
		}
		urut += 3;
	}

	riwayat.sort((a, b) => Date.parse(a.ambil) - Date.parse(b.ambil));
	// Rara (akun penyewa contoh) mendapat sewa X-T30 #2 terakhir minggu ini. Hanya penyewanya yang
	// berganti, jadi nomor tiket, pemakaian rak, dan balik modal tidak bergeser.
	const sewaRara = riwayat.filter((r) => r.item[0].unitId === 'u-cam-04' && !r.telatMenit).at(-1);
	if (sewaRara) sewaRara.pelangganId = 'c-rara';
	const nomorAwal = 1207 - riwayat.length;
	const pelangganRiwayat = NAMA_RIWAYAT.map((nama, i) => ({
		id: `c-r${i}`,
		nama,
		wa: `0813${String(10_000_000 + i * 7_919_311).slice(0, 8)}`
	}));
	pelanggan.push(...pelangganRiwayat);
	const pelangganPutar = [
		...pelangganRiwayat.map((p) => p.id),
		'c-rizky',
		'c-salsa',
		'c-teguh',
		'c-nadia',
		'c-lumen',
		'c-kevin'
	];

	const selesai: Tiket[] = riwayat.map((r, i) => {
		const nomor = `SW-${nomorAwal + i}`;
		const pelangganId = r.pelangganId ?? pelangganPutar[(i * 5) % pelangganPutar.length];
		const hari = hariSewa(r.ambil, r.janji);
		const kembali = iso(Date.parse(r.janji) + (r.telatMenit ?? -30) * 60_000);
		const tagihan = barisSewa(r.item, hari, units, paket);
		if (r.telatMenit) {
			const jam = Math.floor(r.telatMenit / 60);
			tagihan.push({ jenis: 'telat', label: `Telat ${jam} jam × 15.000`, jumlah: jam * 15_000 });
		}
		const total = tagihan.reduce((x, b) => x + b.jumlah, 0);
		const nama = pelanggan.find((p) => p.id === pelangganId)!.nama;
		return {
			id: `t-${nomor.toLowerCase()}`,
			nomor,
			pelangganId,
			item: r.item,
			ambil: r.ambil,
			janjiBalik: r.janji,
			status: 'selesai',
			jaminan: { jenis: JAMINAN[i % 3], atasNama: nama, dikembalikanPada: kembali },
			kondisiKeluar: kondisiLengkap(r.item, r.ambil),
			kondisiKembali: kondisiLengkap(r.item, kembali),
			kembaliPada: kembali,
			tagihan,
			pembayaran: [{ jumlah: total, pada: kembali, metode: METODE[i % 3] }]
		};
	});

	// BK-0001: Rara mengajukan Sigma 30mm, di luar unit dan tanggal yang dipakai alur juri.
	const permintaan: Permintaan[] = [
		{
			id: 'bk-0001',
			kode: 'BK-0001',
			tokoId: TOKO_DEMO_ID,
			akunPenyewaId: 'p-rara',
			nama: 'Rara Anindita',
			wa: '081390001234',
			item: [{ unitId: 'u-lns-01' }],
			ambil: t(4, '10.00'),
			janjiBalik: t(5, '17.00'),
			jaminan: 'KTM',
			catatan: 'Untuk foto wisuda. Hood-nya ikut, ya?',
			status: 'menunggu',
			dibuatPada: t(0, '17.42')
		}
	];

	return {
		akun: AKUN_DEMO,
		permintaan,
		data: {
			versi: VERSI_SKEMA,
			toko: {
				id: TOKO_DEMO_ID,
				nama: 'Rana Kamera',
				area: 'Kemanggisan, Jakarta Barat',
				kategori: ['kamera'],
				pemilik: 'Arif Setiawan',
				wa: '081234567890',
				jamBuka: '08.00',
				jamTutup: '21.00',
				dendaPerJam: 15_000,
				toleransiMenit: 15,
				demo: { tanggal: t(0, JAM_DEMO) }
			},
			units,
			paket,
			pelanggan,
			tiket: [...selesai, ...aktif],
			servis: [
				{
					id: 's-1',
					unitId: 'u-cam-01',
					mulai: t(11, '09.00'),
					selesai: t(13, '09.00'),
					catatan: 'Bersihkan sensor',
					biaya: 150_000
				},
				{
					id: 's-2',
					unitId: 'u-lns-01',
					mulai: t(14, '09.00'),
					selesai: t(17, '09.00'),
					catatan: 'Kalibrasi fokus',
					biaya: 250_000
				}
			]
		}
	};
}

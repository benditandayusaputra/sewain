<script lang="ts">
	import { goto } from '$app/navigation';
	import { tick } from 'svelte';
	import { kodeUnitBerikut } from '$lib/domain/aturan';
	import type { DataToko, KategoriToko, Unit } from '$lib/domain/types';
	import { VERSI_SKEMA } from '$lib/data/seed';
	import { cekJam, cekRupiah, cekSandiBaru, cekWa, keAngka, wajib, type Galat } from '$lib/form';
	import { menitDariJam } from '$lib/domain/waktu';
	import { muat } from '$lib/stores/muat.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Centang from '$lib/ui/Centang.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import Field from '$lib/ui/Field.svelte';
	import { fokusGalatPertama } from '$lib/ui/fokusGalat';
	import Ilustrasi from '$lib/ui/Ilustrasi.svelte';
	import PasswordField from '$lib/ui/PasswordField.svelte';
	import PilihanRadio from '$lib/ui/PilihanRadio.svelte';
	import RingkasanGalat from '$lib/ui/RingkasanGalat.svelte';
	import AuthShell from '$lib/ui/shell/AuthShell.svelte';

	let langkah = $state<1 | 2>(1);
	let judul = $state<HTMLElement>();

	// Langkah 1
	let namaToko = $state('');
	let kategori = $state<KategoriToko[]>(['kamera']);
	let pemilik = $state('');
	let wa = $state('');
	let sandi = $state('');
	let setuju = $state(false);
	// Langkah 2
	let jamBuka = $state('08.00');
	let jamTutup = $state('21.00');
	let denda = $state('15000');
	let toleransi = $state('15');
	let tambahUnit = $state(true);
	let namaUnit = $state('');
	let rakUnit = $state<'kamera' | 'lensa' | 'audio-gimbal'>('kamera');
	let tarifUnit = $state('');

	let galat = $state<Galat>({});
	let ringkasan = $state<Galat | null>(null);
	let proses = $state(false);

	const KATEGORI: { k: KategoriToko; label: string }[] = [
		{ k: 'kamera', label: 'Kamera & lensa' },
		{ k: 'camping', label: 'Alat camping' },
		{ k: 'kostum', label: 'Kostum' },
		{ k: 'lainnya', label: 'Lainnya' }
	];
	const LABEL: Record<string, string> = {
		namaToko: 'Nama toko',
		kategori: 'Yang kamu sewakan',
		pemilik: 'Nama pemilik',
		wa: 'Nomor WhatsApp',
		sandi: 'Kata sandi',
		setuju: 'Persetujuan',
		jamBuka: 'Jam buka',
		jamTutup: 'Jam tutup',
		denda: 'Denda per jam',
		toleransi: 'Toleransi telat',
		namaUnit: 'Nama unit',
		tarifUnit: 'Tarif per hari'
	};

	const cek: Record<string, () => string | null> = {
		namaToko: () => wajib(namaToko, 'Isi nama toko, misalnya Rana Kamera.'),
		kategori: () => (kategori.length ? null : 'Pilih minimal satu jenis barang yang kamu sewakan.'),
		pemilik: () => wajib(pemilik, 'Isi nama pemilik toko.'),
		wa: () =>
			cekWa(wa) ??
			(sesi.loginTerpakai(wa)
				? 'Nomor ini sudah terdaftar. Masuk dengan nomor ini, atau pakai nomor lain.'
				: null),
		sandi: () => cekSandiBaru(sandi),
		setuju: () => (setuju ? null : 'Centang persetujuan untuk melanjutkan.'),
		jamBuka: () => cekJam(jamBuka, 'Jam buka'),
		jamTutup: () => {
			const g = cekJam(jamTutup, 'Jam tutup');
			if (g || cekJam(jamBuka, 'x')) return g;
			return menitDariJam(jamTutup) > menitDariJam(jamBuka) ? null : 'Jam tutup harus setelah jam buka.';
		},
		denda: () => cekRupiah(denda, 'Denda per jam', { min: 0, maks: 1_000_000 }),
		toleransi: () => {
			const n = keAngka(toleransi);
			return toleransi === '' || n > 120 ? 'Isi toleransi 0 sampai 120 menit.' : null;
		},
		namaUnit: () =>
			tambahUnit ? wajib(namaUnit, 'Isi nama unit, misalnya Sony A6400 #1. Atau pilih lewati.') : null,
		tarifUnit: () => (tambahUnit ? cekRupiah(tarifUnit, 'Tarif per hari', { min: 1000 }) : null)
	};
	const FIELD_1 = ['namaToko', 'kategori', 'pemilik', 'wa', 'sandi', 'setuju'];
	const FIELD_2 = ['jamBuka', 'jamTutup', 'denda', 'toleransi', 'namaUnit', 'tarifUnit'];

	const blur = (id: string) => () => {
		galat[id] = cek[id]();
	};

	function validasi(ids: string[]) {
		const g: Galat = {};
		for (const id of ids) g[id] = cek[id]();
		galat = g;
		return !Object.values(g).some(Boolean);
	}

	async function lanjut(e: SubmitEvent) {
		e.preventDefault();
		if (!validasi(FIELD_1)) {
			ringkasan = { ...galat };
			return fokusGalatPertama(galat, FIELD_1);
		}
		ringkasan = null;
		galat = {};
		langkah = 2;
		await tick();
		judul?.focus();
	}

	async function selesai(e: SubmitEvent) {
		e.preventDefault();
		if (!validasi(FIELD_2)) {
			ringkasan = { ...galat };
			return fokusGalatPertama(galat, FIELD_2);
		}
		proses = true;
		const id = `t-${Date.now().toString(36)}`;
		const awalan = { kamera: 'CAM', lensa: 'LNS', 'audio-gimbal': 'AUD' }[rakUnit];
		const units: Unit[] = tambahUnit
			? [
					{
						id: `u-${Date.now().toString(36)}`,
						kode: kodeUnitBerikut([], awalan),
						nama: namaUnit.trim(),
						rak: rakUnit,
						tarifHarian: keAngka(tarifUnit),
						hargaBeli: 0,
						tanggalBeli: new Date().toISOString().slice(0, 10),
						komponen: [{ id: `k-${Date.now().toString(36)}`, nama: 'Unit utama', jumlah: 1, hargaGanti: 0 }],
						foto: [],
						status: 'aktif'
					}
				]
			: [];
		const data: DataToko = {
			versi: VERSI_SKEMA,
			toko: {
				id,
				nama: namaToko.trim(),
				area: '',
				kategori,
				pemilik: pemilik.trim(),
				wa: wa.trim(),
				jamBuka: jamBuka.replace(':', '.'),
				jamTutup: jamTutup.replace(':', '.'),
				dendaPerJam: keAngka(denda),
				toleransiMenit: keAngka(toleransi)
			},
			units,
			paket: [],
			pelanggan: [],
			tiket: [],
			servis: []
		};
		const ok = await sesi.daftar(
			data,
			{
				id: `a-${Date.now().toString(36)}`,
				tokoId: id,
				nama: pemilik.trim(),
				login: wa.trim(),
				peran: 'pemilik'
			},
			sandi
		);
		proses = false;
		if (!ok) return;
		muat.picu();
		toast.tampil(`Toko ${namaToko.trim()} siap. Lengkapi barangmu di menu Barang.`, 'ok');
		goto(units.length ? '/hari-ini' : '/rak', { replaceState: true });
	}

	const togelKategori = (k: KategoriToko) =>
		(kategori = kategori.includes(k) ? kategori.filter((x) => x !== k) : [...kategori, k]);
</script>

<svelte:head><title>Daftarkan toko · Sewain</title></svelte:head>

<AuthShell
	jenis="pasang-label"
	judulBrand="Pasang label sekali, rakmu siap disewa."
	teksBrand="Daftarkan barang per unit beserta komponennya. Jadwal, tarif, dan label sewanya langsung jadi."
	labelIlustrasi="Pemilik toko memasang label sewa di rak kamera"
>
	<div>
		<div aria-hidden="true" class="mb-2.5 flex gap-1">
			<span class="h-1 flex-1 rounded-xs bg-pri"></span>
			<span class="h-1 flex-1 rounded-xs {langkah === 2 ? 'bg-pri' : 'bg-ln'}"></span>
		</div>
		<div class="flex items-end gap-3">
			<div class="min-w-0 flex-1">
				<div class="font-mono text-seksi tracking-caps text-mu">
					LANGKAH {langkah} DARI 2 · {langkah === 1 ? 'DATA TOKO' : 'JAM BUKA & DENDA'}
				</div>
				<h1 bind:this={judul} tabindex="-1" class="m-0 mt-1 text-h1 outline-none">
					{langkah === 1 ? 'Daftarkan toko rentalmu' : 'Aturan sewa tokomu'}
				</h1>
			</div>
			<div class="w-24 shrink-0 overflow-hidden rounded-lg lg:hidden">
				<Ilustrasi
					jenis="pasang-label"
					viewBox="230 30 240 300"
					label="Pemilik toko memasang label sewa di rak kamera"
				/>
			</div>
		</div>
	</div>

	{#if ringkasan}<RingkasanGalat galat={ringkasan} label={LABEL} />{/if}

	{#if langkah === 1}
		<form novalidate onsubmit={lanjut} class="flex flex-col gap-2.5 lg:gap-3">
			<Field
				id="namaToko"
				label="Nama toko"
				tinggi={46}
				bind:value={namaToko}
				error={galat.namaToko}
				autocomplete="organization"
				onblur={blur('namaToko')}
			/>
			<fieldset
				class="m-0 flex flex-col gap-1.5 border-0 p-0"
				data-field="kategori"
				aria-describedby={galat.kategori ? 'kategori-err' : undefined}
			>
				<legend class="pb-1.5 text-label font-semibold">Yang kamu sewakan</legend>
				<div class="flex flex-wrap gap-1.5" id="kategori" tabindex="-1">
					{#each KATEGORI as k (k.k)}
						<Chip aktif={kategori.includes(k.k)} onclick={() => togelKategori(k.k)}>{k.label}</Chip>
					{/each}
				</div>
				{#if galat.kategori}<span id="kategori-err" class="text-ket font-semibold text-err-ink">
						{galat.kategori}
					</span>{/if}
			</fieldset>
			<div class="grid gap-2.5 lg:grid-cols-2 lg:gap-3">
				<Field
					id="pemilik"
					label="Nama pemilik"
					tinggi={46}
					bind:value={pemilik}
					error={galat.pemilik}
					autocomplete="name"
					onblur={blur('pemilik')}
				/>
				<Field
					id="wa"
					label="Nomor WhatsApp"
					tinggi={46}
					type="tel"
					inputmode="tel"
					mono
					bind:value={wa}
					error={galat.wa}
					autocomplete="tel"
					placeholder="0812 3456 7890"
					onblur={() => wa && blur('wa')()}
				/>
			</div>
			<PasswordField
				id="sandi"
				tinggi={46}
				meter
				bind:value={sandi}
				error={galat.sandi}
				autocomplete="new-password"
				onblur={() => sandi && blur('sandi')()}
			/>
			<div data-field="setuju" class="flex flex-col gap-1">
				<label class="flex items-start gap-2.5 text-label leading-[1.4] text-mu">
					<Centang
						id="setuju"
						bind:checked={setuju}
						aria-describedby={galat.setuju ? 'setuju-err' : undefined}
					/>
					Saya setuju dengan syarat layanan dan kebijakan privasi Sewain.
				</label>
				{#if galat.setuju}<span id="setuju-err" class="pl-7 text-ket font-semibold text-err-ink">
						{galat.setuju}
					</span>{/if}
			</div>
			<Button type="submit" penuh>Lanjut: jam buka &amp; denda</Button>
		</form>
	{:else}
		<form novalidate onsubmit={selesai} class="flex flex-col gap-3">
			<div class="grid grid-cols-2 gap-3">
				<Field
					id="jamBuka"
					label="Jam buka"
					tinggi={46}
					mono
					inputmode="numeric"
					bind:value={jamBuka}
					error={galat.jamBuka}
					onblur={blur('jamBuka')}
				/>
				<Field
					id="jamTutup"
					label="Jam tutup"
					tinggi={46}
					mono
					inputmode="numeric"
					bind:value={jamTutup}
					error={galat.jamTutup}
					onblur={blur('jamTutup')}
				/>
				<Field
					id="denda"
					label="Denda per jam (Rp)"
					tinggi={46}
					mono
					inputmode="numeric"
					bind:value={denda}
					error={galat.denda}
					onblur={blur('denda')}
				/>
				<Field
					id="toleransi"
					label="Toleransi (menit)"
					tinggi={46}
					mono
					inputmode="numeric"
					bind:value={toleransi}
					error={galat.toleransi}
					onblur={blur('toleransi')}
				/>
			</div>
			<p class="m-0 text-ket text-mu">
				Telat lewat toleransi didenda per jam penuh. Telat lebih dari 12 jam dihitung 1 hari sewa tambahan.
			</p>

			<fieldset class="m-0 flex flex-col gap-2.5 rounded-lg border border-ln bg-sf p-3.5">
				<legend class="px-1 text-label font-semibold">Unit pertama (boleh dilewati)</legend>
				<label class="flex items-center gap-2.5 text-label">
					<Centang bind:checked={tambahUnit} />Tambahkan satu unit sekarang
				</label>
				{#if tambahUnit}
					<Field
						id="namaUnit"
						label="Nama unit"
						tinggi={46}
						bind:value={namaUnit}
						error={galat.namaUnit}
						placeholder="Sony A6400 #1"
						onblur={blur('namaUnit')}
					/>
					<PilihanRadio
						nama="rakUnit"
						legend="Rak"
						bind:value={rakUnit}
						pilihan={[
							{ nilai: 'kamera', label: 'Kamera' },
							{ nilai: 'lensa', label: 'Lensa' },
							{ nilai: 'audio-gimbal', label: 'Audio & gimbal' }
						]}
					/>
					<Field
						id="tarifUnit"
						label="Tarif per hari (Rp)"
						tinggi={46}
						mono
						inputmode="numeric"
						bind:value={tarifUnit}
						error={galat.tarifUnit}
						placeholder="85000"
						onblur={blur('tarifUnit')}
					/>
				{/if}
			</fieldset>
			<div class="flex gap-2">
				<Button varian="sekunder" onclick={() => ((langkah = 1), (ringkasan = null), (galat = {}))}>
					Kembali
				</Button>
				<Button type="submit" penuh class="flex-1" disabled={proses}>
					{proses ? 'Menyimpan…' : 'Buka toko'}
				</Button>
			</div>
		</form>
	{/if}

	<div class="m-0 mt-auto flex flex-col gap-1 text-center text-kecil text-mu lg:mt-0 lg:text-left">
		<p class="m-0">
			Sudah punya akun? <a href="/masuk" class="font-bold text-link no-underline hover:underline">Masuk</a>
		</p>
		<p class="m-0">
			Mau menyewa barang? <a href="/daftar/penyewa" class="font-bold text-link no-underline hover:underline">
				Daftar sebagai penyewa
			</a>
		</p>
	</div>
</AuthShell>

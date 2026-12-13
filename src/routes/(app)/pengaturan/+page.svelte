<script lang="ts">
	import { goto } from '$app/navigation';
	import { menitDariJam } from '$lib/domain/waktu';
	import { cekJam, cekRupiah, cekWa, keAngka, wajib, type Galat } from '$lib/form';
	import { muat } from '$lib/stores/muat.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Field from '$lib/ui/Field.svelte';
	import { fokusGalatPertama } from '$lib/ui/fokusGalat';
	import PilihGaya from '$lib/ui/PilihGaya.svelte';
	import PilihTema from '$lib/ui/PilihTema.svelte';
	import RingkasanGalat from '$lib/ui/RingkasanGalat.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';

	const t = toko.data!.toko;
	let nama = $state(t.nama);
	let area = $state(t.area);
	let wa = $state(t.wa);
	let jamBuka = $state(t.jamBuka);
	let jamTutup = $state(t.jamTutup);
	let denda = $state(String(t.dendaPerJam));
	let toleransi = $state(String(t.toleransiMenit));
	let galat = $state<Galat>({});
	let ringkasan = $state<Galat | null>(null);
	let konfirmasiReset = $state(false);
	let konfirmasiKeluar = $state(false);

	const LABEL: Record<string, string> = {
		nama: 'Nama toko',
		wa: 'Nomor WA toko',
		jamBuka: 'Jam buka',
		jamTutup: 'Jam tutup',
		denda: 'Denda per jam',
		toleransi: 'Toleransi'
	};
	function simpan(e: SubmitEvent) {
		e.preventDefault();
		galat = {
			nama: wajib(nama, 'Isi nama toko.'),
			wa: cekWa(wa, 'Nomor WA toko'),
			jamBuka: cekJam(jamBuka, 'Jam buka'),
			jamTutup:
				cekJam(jamTutup, 'Jam tutup') ??
				(!cekJam(jamBuka, 'x') && menitDariJam(jamTutup) <= menitDariJam(jamBuka)
					? 'Jam tutup harus setelah jam buka.'
					: null),
			denda: cekRupiah(denda, 'Denda per jam', { min: 0, maks: 1_000_000 }),
			toleransi: toleransi === '' || keAngka(toleransi) > 120 ? 'Isi toleransi 0 sampai 120 menit.' : null
		};
		if (Object.values(galat).some(Boolean)) {
			ringkasan = { ...galat };
			return fokusGalatPertama(galat, Object.keys(LABEL));
		}
		ringkasan = null;
		const ok = toko.ubah((x) => {
			Object.assign(x.toko, {
				nama: nama.trim(),
				area: area.trim(),
				wa: wa.trim(),
				jamBuka: jamBuka.replace(':', '.'),
				jamTutup: jamTutup.replace(':', '.'),
				dendaPerJam: keAngka(denda),
				toleransiMenit: keAngka(toleransi)
			});
		});
		if (ok)
			toast.tampil(
				'Pengaturan toko tersimpan. Denda baru berlaku untuk barang yang diterima setelah ini.',
				'ok'
			);
	}
	function reset() {
		konfirmasiReset = false;
		if (!sesi.resetContoh()) return;
		muat.picu();
		toast.tampil('Data contoh dikembalikan seperti awal.', 'ok');
		goto('/hari-ini');
	}
</script>

<svelte:head><title>Pengaturan · Sewain</title></svelte:head>

<div class="halaman max-w-[720px]! lg:mx-0! lg:max-w-none!">
	<KepalaDesktop />
	<h1 class="m-0 text-h1">Pengaturan</h1>

	{#if ringkasan}<RingkasanGalat galat={ringkasan} label={LABEL} />{/if}

	<div class="flex flex-col gap-[18px] lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
		<form novalidate onsubmit={simpan} class="flex flex-col gap-3">
			<h2 class="label-seksi m-0 font-normal">Profil toko</h2>
			<Field id="nama" label="Nama toko" bind:value={nama} error={galat.nama} />
			<div class="grid gap-3 md:grid-cols-2">
				<Field id="area" label="Area" bind:value={area} placeholder="Kemanggisan, Jakarta Barat" />
				<Field id="wa" label="Nomor WA toko" type="tel" mono bind:value={wa} error={galat.wa} />
			</div>
			<h2 class="label-seksi m-0 pt-2 font-normal">Jam buka dan denda</h2>
			<div class="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2 2xl:grid-cols-4">
				<Field id="jamBuka" label="Jam buka" mono bind:value={jamBuka} error={galat.jamBuka} />
				<Field id="jamTutup" label="Jam tutup" mono bind:value={jamTutup} error={galat.jamTutup} />
				<Field
					id="denda"
					label="Denda per jam (Rp)"
					mono
					inputmode="numeric"
					bind:value={denda}
					error={galat.denda}
				/>
				<Field
					id="toleransi"
					label="Toleransi (menit)"
					mono
					inputmode="numeric"
					bind:value={toleransi}
					error={galat.toleransi}
				/>
			</div>
			<p class="m-0 text-ket text-mu">
				Telat lebih dari 12 jam otomatis dihitung 1 hari sewa tambahan per 24 jam.
			</p>
			<Button type="submit" class="self-start">Simpan pengaturan</Button>
		</form>

		<div class="flex flex-col gap-[18px]">
			<section aria-labelledby="judul-tema" class="flex flex-col gap-2">
				<h2 id="judul-tema" class="label-seksi m-0 font-normal">Tampilan</h2>
				<p class="m-0 text-label font-semibold">Terang atau gelap</p>
				<div class="max-w-[360px] rounded-md bg-board p-1.5"><PilihTema ringkas={false} /></div>
				<p class="m-0 mt-2 text-label font-semibold">Gaya</p>
				<PilihGaya varian="kartu" />
				<p class="m-0 text-ket text-mu">
					Gaya Kaca otomatis jadi padat bila sistem meminta transparansi dikurangi.
				</p>
			</section>

			<section aria-labelledby="judul-akun" class="flex flex-col gap-2">
				<h2 id="judul-akun" class="label-seksi m-0 font-normal">Akun</h2>
				<p class="m-0 text-kecil">Masuk sebagai <strong>{sesi.akun?.nama}</strong> ({sesi.akun?.login}).</p>
				<div class="flex flex-wrap gap-2">
					{#if toko.demo}<Button varian="sekunder" ukuran="sedang" onclick={() => (konfirmasiReset = true)}>
							Reset data contoh
						</Button>{/if}
					<Button varian="bahaya" ukuran="sedang" onclick={() => (konfirmasiKeluar = true)}>Keluar</Button>
					<Button varian="teks" ukuran="sedang" href="/tentang">Tentang dan kredit foto</Button>
				</div>
				<p class="m-0 text-ket text-mu">
					Semua data tersimpan di browser ini saja (localStorage). Akun dan kata sandi hanya simulasi untuk
					demo.
				</p>
			</section>
		</div>
	</div>
</div>

<Sheet bind:buka={konfirmasiReset} judul="Reset data contoh?">
	<p class="m-0 text-kecil text-tx-2">
		Semua tiket, barang, dan perubahan di toko demo dikembalikan seperti awal, dengan jam demo 18.55 hari ini.
		Perubahan yang kamu buat akan hilang.
	</p>
	{#snippet aksi()}
		<Button varian="sekunder" ukuran="sedang" onclick={() => (konfirmasiReset = false)}>Batal</Button>
		<Button varian="bahaya" ukuran="sedang" onclick={reset}>Ya, reset</Button>
	{/snippet}
</Sheet>

<Sheet bind:buka={konfirmasiKeluar} judul="Keluar dari Sewain?">
	<p class="m-0 text-kecil text-tx-2">
		Data toko tetap tersimpan di browser ini. Masuk lagi dengan akun yang sama untuk melanjutkan.
	</p>
	{#snippet aksi()}
		<Button varian="sekunder" ukuran="sedang" onclick={() => (konfirmasiKeluar = false)}>Batal</Button>
		<Button varian="bahaya" ukuran="sedang" onclick={() => (sesi.keluar(), goto('/masuk'))}>Keluar</Button>
	{/snippet}
</Sheet>

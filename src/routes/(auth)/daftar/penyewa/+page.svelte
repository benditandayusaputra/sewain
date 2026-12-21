<script lang="ts">
	import { goto } from '$app/navigation';
	import { cekSandiBaru, cekWa, wajib, type Galat } from '$lib/form';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Centang from '$lib/ui/Centang.svelte';
	import Field from '$lib/ui/Field.svelte';
	import { fokusGalatPertama } from '$lib/ui/fokusGalat';
	import PasswordField from '$lib/ui/PasswordField.svelte';
	import RingkasanGalat from '$lib/ui/RingkasanGalat.svelte';
	import AuthShell from '$lib/ui/shell/AuthShell.svelte';

	// M9: daftar sebagai penyewa, satu langkah. Nomor WA menjadi login dan penghubung ke tiket di toko.
	let nama = $state('');
	let wa = $state('');
	let sandi = $state('');
	let setuju = $state(false);
	let galat = $state<Galat>({});
	let ringkasan = $state<Galat | null>(null);
	let proses = $state(false);

	const LABEL: Record<string, string> = {
		nama: 'Nama',
		wa: 'Nomor WhatsApp',
		sandi: 'Kata sandi',
		setuju: 'Persetujuan'
	};
	const URUTAN = ['nama', 'wa', 'sandi', 'setuju'];
	const cek: Record<string, () => string | null> = {
		nama: () => wajib(nama, 'Isi namamu seperti di kartu identitas, supaya toko bisa mencocokkan jaminan.'),
		wa: () =>
			cekWa(wa) ??
			(sesi.loginTerpakai(wa)
				? 'Nomor ini sudah terdaftar. Masuk dengan nomor ini, atau pakai nomor lain.'
				: null),
		sandi: () => cekSandiBaru(sandi),
		setuju: () => (setuju ? null : 'Centang persetujuan untuk melanjutkan.')
	};
	const blur = (id: string) => () => {
		galat[id] = cek[id]();
	};

	async function kirim(e: SubmitEvent) {
		e.preventDefault();
		const g: Galat = {};
		for (const id of URUTAN) g[id] = cek[id]();
		galat = g;
		if (Object.values(g).some(Boolean)) {
			ringkasan = { ...g };
			return fokusGalatPertama(g, URUTAN);
		}
		proses = true;
		const ok = await sesi.daftarPenyewa({ nama, wa }, sandi);
		proses = false;
		if (!ok) return;
		toast.tampil(`Halo, ${nama.trim()}. Cari barang lalu ajukan booking.`, 'ok');
		goto('/sewa', { replaceState: true });
	}
</script>

<svelte:head><title>Daftar sebagai penyewa · Sewain</title></svelte:head>

<AuthShell
	jenis="serah-terima"
	judulBrand="Booking dari HP, toko langsung tahu."
	teksBrand="Ajukan sewa, lihat kapan barang siap diambil, dan dapat pengingat sebelum jam balik."
	labelIlustrasi="Petugas toko menyerahkan kamera ke penyewa, kelengkapan 6 dari 6 sudah dicek"
>
	<div>
		<div class="font-mono text-seksi tracking-caps text-mu">AKUN PENYEWA</div>
		<h1 class="m-0 mt-1 text-h1">Daftar sebagai penyewa</h1>
		<p class="m-0 mt-1.5 text-kecil text-mu">
			Pakai nomor WhatsApp yang sama dengan yang kamu berikan ke toko, supaya sewa lamamu ikut tampil.
		</p>
	</div>

	{#if ringkasan}<RingkasanGalat galat={ringkasan} label={LABEL} />{/if}

	<form novalidate onsubmit={kirim} class="flex flex-col gap-3">
		<Field
			id="nama"
			label="Nama"
			tinggi={46}
			bind:value={nama}
			error={galat.nama}
			autocomplete="name"
			maxlength={60}
			onblur={blur('nama')}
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
		<Button type="submit" penuh disabled={proses}>{proses ? 'Menyimpan…' : 'Buat akun penyewa'}</Button>
	</form>

	<p class="m-0 mt-auto text-center text-kecil text-mu lg:mt-0 lg:text-left">
		Sudah punya akun? <a href="/masuk" class="font-bold text-link no-underline hover:underline">Masuk</a>
	</p>
</AuthShell>

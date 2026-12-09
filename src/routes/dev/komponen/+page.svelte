<script lang="ts">
	import { toast } from '$lib/stores/toast.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Centang from '$lib/ui/Centang.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Field from '$lib/ui/Field.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon, { IKON, type NamaIkon } from '$lib/ui/Ikon.svelte';
	import KodeUnit from '$lib/ui/KodeUnit.svelte';
	import Logo from '$lib/ui/Logo.svelte';
	import PasswordField from '$lib/ui/PasswordField.svelte';
	import PilihanRadio from '$lib/ui/PilihanRadio.svelte';
	import PilihTema from '$lib/ui/PilihTema.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';
	import SkeletonBaris from '$lib/ui/skeleton/SkeletonBaris.svelte';
	import SkeletonFoto from '$lib/ui/skeleton/SkeletonFoto.svelte';
	import SkeletonKalender from '$lib/ui/skeleton/SkeletonKalender.svelte';
	import SkeletonKatalog from '$lib/ui/skeleton/SkeletonKatalog.svelte';
	import SkeletonNota from '$lib/ui/skeleton/SkeletonNota.svelte';
	import SkeletonTiket from '$lib/ui/skeleton/SkeletonTiket.svelte';
	import Stempel from '$lib/ui/Stempel.svelte';
	import TiketCard from '$lib/ui/TiketCard.svelte';
	import Uang from '$lib/ui/Uang.svelte';
	import Nota from '$lib/ui/tiket/Nota.svelte';

	let nama = $state('');
	let wa = $state('812 3456');
	let sandi = $state('ranakamera24');
	let jaminan = $state<'KTP' | 'KTM' | 'SIM' | undefined>('KTM');
	let chip = $state(true);
	let cek = $state(true);
	let sheet = $state(false);
</script>

<svelte:head><title>Komponen · Sewain</title></svelte:head>

<main id="konten" class="mx-auto flex max-w-[960px] flex-col gap-8 px-5 py-8">
	<header class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<Logo />
			<h1 class="m-0 mt-2 text-[28px] font-extrabold tracking-[-0.025em]">Komponen dasar</h1>
		</div>
		<div class="w-[280px] rounded-md bg-board p-1.5"><PilihTema ringkas={false} /></div>
	</header>

	{#snippet blok(judul: string)}<h2 class="label-seksi m-0 border-b border-ln pb-1 font-normal">
			{judul}
		</h2>{/snippet}

	<section class="flex flex-col gap-3">
		{@render blok('Tombol')}
		<div class="flex flex-wrap items-center gap-2">
			<Button>Utama</Button><Button varian="sekunder">Sekunder</Button><Button varian="teks">
				Teks
			</Button><Button varian="bahaya">Bahaya</Button>
			<Button ukuran="sedang">Sedang</Button><Button ukuran="kecil" varian="sekunder">Kecil</Button><Button
				disabled
			>
				Nonaktif
			</Button>
		</div>
	</section>

	<section class="grid gap-4 md:grid-cols-2">
		{@render blok('Field')}<span></span>
		<Field id="d-nama" label="Nama toko" bind:value={nama} bantuan="Teks bantuan di bawah field." />
		<Field
			id="d-wa"
			label="Nomor WhatsApp"
			mono
			bind:value={wa}
			error="Awali dengan 08 atau +62, minimal 10 angka"
		/>
		<PasswordField id="d-pw" meter bind:value={sandi} />
		<PilihanRadio
			nama="d-jaminan"
			legend="Jaminan (radio)"
			bind:value={jaminan}
			pilihan={[
				{ nilai: 'KTP', label: 'KTP' },
				{ nilai: 'KTM', label: 'KTM' },
				{ nilai: 'SIM', label: 'SIM' }
			]}
		/>
	</section>

	<section class="flex flex-col gap-3">
		{@render blok('Chip, stempel, kode, uang, centang')}
		<div class="flex flex-wrap items-center gap-3">
			<Chip aktif={chip} titik jumlah={4} onclick={() => (chip = !chip)}>Kamera</Chip>
			<Chip titik jumlah={2}>Lensa</Chip>
			<Stempel>Buka s.d. 21.00</Stempel><Stempel warna="ok" putar={-8} ukuran={11}>Lunas</Stempel>
			<KodeUnit kode="CAM-02" /><Uang nilai={105000} class="text-lg font-semibold" />
			<label class="flex items-center gap-2 text-sm"><Centang bind:checked={cek} />Baterai NP-FW50</label>
		</div>
		<div class="flex flex-wrap gap-2 text-tx">
			{#each Object.keys(IKON) as n (n)}<span
					class="flex size-10 items-center justify-center rounded-sm border border-ln"
					title={n}
				>
					<Ikon nama={n as NamaIkon} />
				</span>{/each}
		</div>
	</section>

	<section class="grid gap-4 md:grid-cols-2">
		{@render blok('Tiket, nota, foto')}<span></span>
		<TiketCard telat>
			{#snippet atas()}<div class="p-3">
					<strong>Sony A6400 #2</strong>
					<p class="m-0 text-[13px] font-bold text-late-ink">Lewat 2 jam 10 menit</p>
				</div>{/snippet}
			{#snippet bawah()}<div class="flex justify-end gap-2 p-3">
					<Button ukuran="sedang" varian="sekunder">Chat WA</Button><Button ukuran="sedang">
						Terima barang
					</Button>
				</div>{/snippet}
		</TiketCard>
		<Nota
			baris={[
				{ jenis: 'sewa', label: 'Sewa 2 hari × 85.000', jumlah: 170000 },
				{ jenis: 'telat', label: 'Telat 2 jam × 15.000', jumlah: 30000 },
				{ jenis: 'ganti', label: 'Baterai NP-FW50 ×1', jumlah: 75000 }
			]}
			pembayaran={[{ jumlah: 170000 }]}
			sewaLunas
		/>
		<Foto src="/foto/unit/cam-02-1.webp" alt="Sony A6400" class="aspect-[4/5] rounded-md" />
		<Foto src="/foto/tidak-ada.webp" alt="Foto gagal dimuat" class="aspect-[4/5] rounded-md" />
	</section>

	<section class="flex flex-col gap-3">
		{@render blok('Sheet, toast, state kosong')}
		<div class="flex flex-wrap gap-2">
			<Button varian="sekunder" onclick={() => (sheet = true)}>Buka sheet</Button>
			<Button varian="sekunder" onclick={() => toast.tampil('Tiket SW-1218 tersimpan.', 'ok')}>
				Toast sukses
			</Button>
			<Button
				varian="sekunder"
				onclick={() => toast.tampil('Penyimpanan browser penuh. Reset data contoh lalu coba lagi.', 'galat')}
			>
				Toast galat
			</Button>
		</div>
		<EmptyState judul="Rak masih kosong" teks="Tambahkan unit pertamamu.">
			{#snippet aksi()}<Button ukuran="sedang">Tambah unit</Button>{/snippet}
		</EmptyState>
	</section>

	<section class="grid gap-4 md:grid-cols-2">
		{@render blok('Skeleton')}<span></span>
		<SkeletonTiket /><SkeletonBaris />
		<div class="grid grid-cols-2 gap-2"><SkeletonKatalog jumlah={2} /></div>
		<div class="flex flex-col gap-2"><SkeletonFoto teks="Memproses foto…" /><SkeletonNota /></div>
		<div class="overflow-x-auto md:col-span-2"><SkeletonKalender /></div>
	</section>
</main>

<Sheet bind:buka={sheet} judul="Contoh sheet">
	<p class="m-0 text-sm">Fokus tertahan di dalam dialog. Tekan Esc untuk menutup.</p>
	{#snippet aksi()}<Button ukuran="sedang" onclick={() => (sheet = false)}>Tutup</Button>{/snippet}
</Sheet>

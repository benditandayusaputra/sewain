<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { cekLogin, wajib, type Galat } from '$lib/form';
	import { muat } from '$lib/stores/muat.svelte';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Centang from '$lib/ui/Centang.svelte';
	import Field from '$lib/ui/Field.svelte';
	import { fokusGalatPertama } from '$lib/ui/fokusGalat';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Ilustrasi from '$lib/ui/Ilustrasi.svelte';
	import PasswordField from '$lib/ui/PasswordField.svelte';
	import RingkasanGalat from '$lib/ui/RingkasanGalat.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';
	import Stempel from '$lib/ui/Stempel.svelte';
	import AuthShell from '$lib/ui/shell/AuthShell.svelte';

	let login = $state('');
	let sandi = $state('');
	let ingat = $state(true);
	let galat = $state<Galat>({ login: null, sandi: null });
	let ringkasan = $state<Galat | null>(null);
	let proses = $state(false);
	let lupa = $state(false);

	const LABEL = { login: 'Email atau nomor WA', sandi: 'Kata sandi' };
	const tujuan = () => {
		const ke = page.url.searchParams.get('ke');
		return ke?.startsWith('/') && !ke.startsWith('//') ? ke : '/hari-ini';
	};
	const validasi = () => ({ login: cekLogin(login), sandi: wajib(sandi, 'Isi kata sandi akunmu.') });

	async function kirim(e: SubmitEvent) {
		e.preventDefault();
		galat = validasi();
		if (galat.login || galat.sandi) {
			ringkasan = { ...galat };
			return fokusGalatPertama(galat, ['login', 'sandi']);
		}
		proses = true;
		const hasil = await sesi.masuk(login, sandi, ingat);
		proses = false;
		if (hasil === 'ok') {
			muat.picu();
			return goto(tujuan(), { replaceState: true });
		}
		galat =
			hasil === 'tidak-ada'
				? {
						login: 'Akun ini belum terdaftar di browser ini. Daftarkan toko, atau coba data contoh.',
						sandi: null
					}
				: { login: null, sandi: 'Kata sandi salah. Periksa huruf besar dan kecil, lalu coba lagi.' };
		ringkasan = { ...galat };
		fokusGalatPertama(galat, ['login', 'sandi']);
	}

	function coba() {
		if (!sesi.masukContoh()) return;
		muat.picu();
		toast.tampil('Masuk ke toko demo Rana Kamera.', 'ok');
		goto(tujuan(), { replaceState: true });
	}
</script>

<svelte:head><title>Masuk · Sewain</title></svelte:head>

<AuthShell
	jenis="serah-terima"
	judulBrand="Barang keluar tercatat. Barang kembali lengkap."
	teksBrand="Jadwal per unit, cek kelengkapan saat serah terima, dan denda yang terhitung sendiri."
	labelIlustrasi="Petugas toko menyerahkan kamera ke penyewa, kelengkapan 6 dari 6 sudah dicek"
>
	<div class="overflow-hidden rounded-xl lg:hidden">
		<Ilustrasi
			jenis="serah-terima"
			viewBox="14 101 452 229"
			label="Petugas toko menyerahkan kamera ke penyewa, kelengkapan 6 dari 6 sudah dicek"
		/>
	</div>
	<div>
		<h1 class="m-0 text-[28px] leading-[1.15] font-extrabold tracking-[-0.025em] lg:text-[30px]">
			Masuk ke meja sewa
		</h1>
		<p class="m-0 mt-1.5 hidden text-sm text-mu lg:block">Untuk pemilik dan petugas toko.</p>
	</div>

	{#if ringkasan}<RingkasanGalat galat={ringkasan} label={LABEL} />{/if}

	<form
		novalidate
		onsubmit={kirim}
		class="relative rounded-lg border border-ln bg-sf lg:border-0 lg:bg-transparent"
		style="--lubang: var(--bg)"
	>
		<div class="flex flex-col gap-3.5 px-4 pt-4 pb-[18px] lg:p-0">
			<div class="flex items-center justify-between lg:hidden">
				<span class="font-mono text-[11px] tracking-[0.1em] text-mu">TIKET MASUK</span>
				<Stempel>Petugas &amp; pemilik</Stempel>
			</div>
			<Field
				id="login"
				label={LABEL.login}
				bind:value={login}
				error={galat.login}
				autocomplete="username"
				placeholder="contoh: 0812 3456 7890"
				onblur={() => login && (galat.login = cekLogin(login))}
			/>
			<PasswordField
				id="sandi"
				bind:value={sandi}
				error={galat.sandi}
				autocomplete="current-password"
				onblur={() => sandi && (galat.sandi = null)}
			>
				{#snippet labelKanan()}
					<button
						type="button"
						class="hidden text-[13px] font-semibold text-link hover:underline lg:inline"
						onclick={() => (lupa = true)}
					>
						Lupa kata sandi?
					</button>
				{/snippet}
			</PasswordField>
			<div class="flex items-center justify-between text-[13px]">
				<label class="flex min-h-8 items-center gap-2">
					<Centang bind:checked={ingat} /><span>
						Ingat saya<span class="hidden lg:inline">&nbsp;di perangkat ini</span>
					</span>
				</label>
				<button
					type="button"
					class="py-1.5 font-semibold text-link hover:underline lg:hidden"
					onclick={() => (lupa = true)}
				>
					Lupa kata sandi?
				</button>
			</div>
		</div>
		<div aria-hidden="true" class="sobekan mx-4! lg:hidden" style="--sobek: var(--ln)"></div>
		<div class="px-4 pt-3.5 pb-4 lg:p-0 lg:pt-4">
			<Button type="submit" penuh disabled={proses}>{proses ? 'Memeriksa…' : 'Masuk'}</Button>
		</div>
	</form>

	<div class="hidden items-center gap-2.5 text-xs text-mu lg:flex">
		<span class="flex-1 border-t border-ln"></span>atau<span class="flex-1 border-t border-ln"></span>
	</div>

	<button
		type="button"
		onclick={coba}
		class="flex items-center gap-3 rounded-lg border-[1.5px] border-dashed border-ln-2 px-3.5 py-3 text-left text-tx hover:bg-sf"
	>
		<span class="text-pri"><Ikon nama="tiket" ukuran={22} /></span>
		<span class="flex flex-1 flex-col">
			<span class="text-sm font-bold">Coba dengan data contoh</span>
			<span class="text-xs text-mu">Toko demo Rana Kamera, tanpa daftar</span>
		</span>
		<span class="text-mu"><Ikon nama="kanan" ukuran={16} tebal={2} /></span>
	</button>

	<p class="m-0 mt-auto text-center text-sm text-mu lg:mt-1.5 lg:text-left">
		Belum punya toko di Sewain? <a href="/daftar" class="font-bold text-link no-underline hover:underline">
			Daftarkan toko
		</a>
	</p>
</AuthShell>

<Sheet bind:buka={lupa} judul="Lupa kata sandi">
	<p class="m-0 text-sm leading-relaxed text-tx-2">
		Sewain menyimpan akun dan data toko di browser ini saja, jadi kata sandi tidak bisa dikirim ulang lewat
		email atau WA. Minta pemilik toko membuatkan akun baru, atau pakai data contoh untuk mencoba.
	</p>
	{#snippet aksi()}
		<Button varian="sekunder" ukuran="sedang" onclick={() => (lupa = false)}>Mengerti</Button>
		<Button ukuran="sedang" onclick={() => ((lupa = false), coba())}>Coba data contoh</Button>
	{/snippet}
</Sheet>

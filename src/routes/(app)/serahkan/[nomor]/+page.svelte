<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { hariSewa, hitungTagihan } from '$lib/domain/aturan';
	import type { MetodeBayar } from '$lib/domain/types';
	import { iso } from '$lib/domain/waktu';
	import { jam, rupiah, tanggal } from '$lib/format';
	import { getar, keluarKanan } from '$lib/motion';
	import { sesi } from '$lib/stores/sesi.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import { fotoTiket, komponenTiket, namaBarang } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import Centang from '$lib/ui/Centang.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import PilihanRadio from '$lib/ui/PilihanRadio.svelte';
	import SlotFoto from '$lib/ui/tiket/SlotFoto.svelte';
	import TiketCard from '$lib/ui/TiketCard.svelte';

	const d = $derived(toko.data!);
	const t = $derived(toko.tiket(page.params.nomor ?? ''));
	const pel = $derived(t ? toko.pelanggan(t.pelangganId) : undefined);
	const grup = $derived(t ? komponenTiket(t, d) : []);
	const semua = $derived(grup.flatMap((g) => g.komponen));

	let ada = $state<Record<string, boolean>>({});
	let catatan = $state<Record<string, string>>({});
	let foto = $state<string | null>(null);
	let bayar = $state<'lunas' | 'nanti'>('lunas');
	let metode = $state<MetodeBayar>('tunai');
	let galat = $state<Record<string, string | null>>({});
	let kartu = $state<HTMLElement>();
	let keluar = $state(false);

	const tg = $derived(t ? hitungTagihan(t.tagihan, t.pembayaran) : null);
	const jumlahAda = $derived(semua.filter((k) => ada[k.id]).length);

	async function serahkan() {
		if (!t || !tg) return;
		const tanpaCatatan = semua.filter((k) => !ada[k.id] && !catatan[k.id]?.trim());
		galat = {
			komponen: tanpaCatatan.length
				? `Centang semua komponen yang dibawa penyewa, atau beri catatan untuk ${tanpaCatatan.map((k) => k.nama).join(', ')}.`
				: null,
			foto: foto ? null : 'Ambil minimal 1 foto kondisi barang sebelum keluar.'
		};
		const salah = Object.entries(galat).find(([, v]) => v);
		if (salah) {
			const el = document.querySelector<HTMLElement>(`[data-field="${salah[0]}"]`);
			getar(el);
			(el?.querySelector<HTMLElement>('input, textarea') ?? el)?.focus();
			return;
		}
		const sekarang = iso(toko.sekarang);
		const ok = toko.ubah((x) => {
			const tk = x.tiket.find((y) => y.id === t.id)!;
			tk.status = 'di-luar';
			const cat = semua
				.filter((k) => !ada[k.id])
				.map((k) => `${k.nama}: ${catatan[k.id].trim()}`)
				.join('; ');
			tk.kondisiKeluar = {
				foto: [foto!],
				...(cat ? { catatan: cat } : {}),
				komponen: semua.map((k) => ({ komponenId: k.id, jumlahAda: ada[k.id] ? k.jumlah : 0 })),
				dicatatPada: sekarang,
				olehAkunId: sesi.akun?.id ?? ''
			};
			if (bayar === 'lunas' && tg.sisa > 0) tk.pembayaran.push({ jumlah: tg.sisa, pada: sekarang, metode });
		});
		if (!ok) return;
		// A12: tiket bergeser ke kanan dan memudar, status berganti "di luar".
		keluar = true;
		await keluarKanan(kartu);
		toast.tampil(
			`${namaBarang(t, d)} sudah di luar bersama ${pel?.nama}. Janji balik ${tanggal(t.janjiBalik)} ${jam(t.janjiBalik)}.`,
			'ok',
			5000
		);
		goto(`/tiket/${t.nomor}`, { replaceState: true });
	}
</script>

<svelte:head><title>Serahkan {page.params.nomor} · Sewain</title></svelte:head>

<div
	class="halaman max-w-[720px]! lg:mx-0! {t && pel && tg && (t.status === 'dipesan' || keluar)
		? 'lg:max-w-none!'
		: ''}"
>
	<header class="flex items-center gap-2">
		<a
			href="/hari-ini"
			aria-label="Kembali ke hari ini"
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</a>
		<h1 class="m-0 flex-1 text-h2">Serahkan barang</h1>
		<span class="font-mono text-ket text-mu">{page.params.nomor}</span>
	</header>

	{#if !t || !pel || !tg}
		<EmptyState ikon="tiket" judul="Tiket tidak ditemukan" teks="Cek lagi nomornya di daftar tiket.">
			{#snippet aksi()}<Button ukuran="sedang" href="/tiket">Daftar tiket</Button>{/snippet}
		</EmptyState>
	{:else if t.status !== 'dipesan' && !keluar}
		<EmptyState
			ikon="tiket"
			judul="Tiket {t.nomor} sudah {t.status === 'di-luar' ? 'diserahkan' : t.status}"
			teks="Barang ini tidak menunggu diserahkan."
		>
			{#snippet aksi()}<Button ukuran="sedang" href="/tiket/{t.nomor}">Lihat tiket</Button>{/snippet}
		</EmptyState>
	{:else}
		<div
			class="flex flex-col gap-[18px] lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
		>
			<div class="flex flex-col gap-[18px]">
				<TiketCard bind:el={kartu}>
					{#snippet atas()}
						<div class="flex gap-3 p-3">
							<Foto src={fotoTiket(t, d)} alt="" class="size-14 shrink-0 rounded-sm" sizes="56px" />
							<div class="flex min-w-0 flex-1 flex-col gap-0.5">
								<span class="text-sedang font-bold">{namaBarang(t, d)} · {pel.nama}</span>
								<span class="text-label text-mu">
									{hariSewa(t.ambil, t.janjiBalik)} hari · balik
									<span class="font-mono">{tanggal(t.janjiBalik)} {jam(t.janjiBalik)}</span>
								</span>
								<span class="text-label font-semibold" aria-live="polite">
									{keluar ? 'Status: di luar' : `Status: dipesan · jaminan ${t.jaminan.jenis}`}
								</span>
							</div>
						</div>
					{/snippet}
				</TiketCard>

				<section aria-labelledby="judul-cek" class="flex flex-col" data-field="komponen">
					<div class="flex items-center justify-between pb-1 font-mono text-seksi tracking-caps text-mu">
						<h2 id="judul-cek" class="m-0 font-normal">KELENGKAPAN KELUAR</h2>
						<span class="flex items-center gap-2">
							{#if jumlahAda < semua.length}<button
									type="button"
									class="h-8 rounded-sm px-2 font-sans text-ket font-semibold tracking-normal text-link hover:underline"
									onclick={() => semua.forEach((k) => (ada[k.id] = true))}
								>
									Centang semua
								</button>{/if}
							<span aria-live="polite">{jumlahAda}/{semua.length}</span>
						</span>
					</div>
					{#if galat.komponen}<p class="m-0 pb-1.5 text-ket font-semibold text-err-ink" role="alert">
							{galat.komponen}
						</p>{/if}
					{#each grup as g (g.label)}
						{#if grup.length > 1}<div class="pt-2 pb-1 text-ket font-semibold text-mu">{g.label}</div>{/if}
						<ul class="m-0 list-none p-0">
							{#each g.komponen as k (k.id)}
								<li class="flex flex-col gap-1.5 border-t border-ln py-2 last:border-b">
									<label class="flex min-h-7 items-center gap-3 text-kecil">
										<Centang
											checked={!!ada[k.id]}
											onchange={(e) => (
												(ada[k.id] = (e.currentTarget as HTMLInputElement).checked),
												(galat.komponen = null)
											)}
										/>
										<span class="flex-1">{k.nama}{k.jumlah > 1 ? ` ×${k.jumlah}` : ''}</span>
									</label>
									{#if !ada[k.id]}
										<label class="ml-8 flex flex-col gap-1 text-ket text-mu">
											Catatan kalau tidak dibawa
											<input
												bind:value={catatan[k.id]}
												placeholder="contoh: penyewa pakai kartu sendiri"
												class="h-10 rounded-sm border-[1.5px] border-ln-2 bg-sf px-3 text-label text-tx"
											/>
										</label>
									{/if}
								</li>
							{/each}
						</ul>
					{/each}
				</section>
			</div>

			<div class="flex flex-col gap-[18px] lg:sticky lg:top-6">
				<section aria-label="Foto kondisi keluar" class="flex flex-col gap-1.5">
					<h2 class="label-seksi m-0 font-normal">Foto kondisi keluar</h2>
					<SlotFoto
						id="foto"
						bind:src={foto}
						label="Foto kondisi saat keluar"
						keterangan="KELUAR {tanggal(toko.sekarang).toUpperCase()} {jam(toko.sekarang)}"
						aksen
						bisaUnggah
						contoh={toko.demo ? fotoTiket(t, d) : null}
						tinggi={170}
						error={galat.foto}
					/>
				</section>

				<section aria-label="Pembayaran" class="flex flex-col gap-2.5">
					<h2 class="label-seksi m-0 font-normal">Pembayaran</h2>
					<p class="m-0 text-kecil">
						Total sewa <span class="font-mono">{rupiah(tg.total)}</span>{tg.dibayar
							? `, sudah masuk ${rupiah(tg.dibayar)}`
							: ''}.
						{#if tg.sisa > 0}Sisa <strong class="font-mono">{rupiah(tg.sisa)}</strong>.{:else}<strong
								class="text-ok"
							>
								Sudah lunas.
							</strong>{/if}
					</p>
					{#if tg.sisa > 0}
						<PilihanRadio
							nama="bayar"
							legend="Sisa dibayar"
							bind:value={bayar}
							pilihan={[
								{ nilai: 'lunas', label: 'Lunas sekarang' },
								{ nilai: 'nanti', label: 'Saat barang kembali' }
							]}
						/>
						{#if bayar === 'lunas'}
							<PilihanRadio
								nama="metode"
								legend="Bayar lewat"
								bind:value={metode}
								pilihan={[
									{ nilai: 'tunai', label: 'Tunai' },
									{ nilai: 'transfer', label: 'Transfer' },
									{ nilai: 'qris', label: 'QRIS' }
								]}
							/>
						{/if}
					{/if}
				</section>

				<Button penuh onclick={serahkan} disabled={keluar}>
					Serahkan barang{tg.sisa > 0 && bayar === 'lunas' ? ` · terima ${rupiah(tg.sisa)}` : ''}
				</Button>
			</div>
		</div>
	{/if}
</div>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { barisSewa, hariSewa, hitungTagihan, statusPermintaan } from '$lib/domain/aturan';
	import { cekPermintaan, samaWa, terimaPermintaan, tolakPermintaan } from '$lib/domain/permintaan';
	import { jam, rupiah, tanggal, tautanWa } from '$lib/format';
	import { toast } from '$lib/stores/toast.svelte';
	import { repo, toko } from '$lib/stores/toko.svelte';
	import { fotoTiket, kodeBarang, namaBarang, statusBooking, teksAlasan, type Nada } from '$lib/tampil';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';

	// M9: toko menimbang booking dari aplikasi penyewa. Ketersediaan dicek ulang dari data terbaru saat
	// tombol ditekan, jadi tiket bentrok tidak mungkin tercipta walaupun ada tab lain yang mengubah data.
	const d = $derived(toko.data!);
	const p = $derived(toko.permintaan.find((x) => x.kode === page.params.kode));
	const st = $derived(p ? statusPermintaan(p, toko.sekarang) : null);
	const bentrok = $derived(p && st === 'menunggu' ? cekPermintaan(p, toko.konteks) : []);
	const lama = $derived(p ? d.pelanggan.find((c) => samaWa(c.wa, p.wa)) : undefined);
	const riwayat = $derived(lama ? d.tiket.filter((t) => t.pelangganId === lama.id) : []);
	const pernahTelat = $derived(riwayat.filter((t) => t.tagihan.some((b) => b.jenis === 'telat')).length);
	const baris = $derived(p ? barisSewa(p.item, hariSewa(p.ambil, p.janjiBalik), d.units, d.paket) : []);
	const total = $derived(hitungTagihan(baris, []).total);
	const tiket = $derived(p?.tiketId ? d.tiket.find((t) => t.id === p.tiketId) : undefined);
	const NADA: Record<Nada, string> = {
		netral: 'border-ln-2 text-mu',
		aktif: 'border-tx text-tx',
		merah: 'border-late text-late-ink',
		ok: 'border-ok text-ok'
	};
	const waktu = (t: string) => `${tanggal(t)} · ${jam(t)}`;

	let proses = $state(false);
	function terima() {
		if (!p) return;
		proses = true;
		const id = d.toko.id;
		const semua = repo().muatPermintaan(id);
		const kini = semua.find((x) => x.id === p.id) ?? p;
		const h = terimaPermintaan(
			kini,
			repo().muatToko(id) ?? d,
			semua,
			toko.sekarang,
			(a) => `${a}-${Date.now().toString(36)}`
		);
		if (!h.ok) {
			proses = false;
			return toast.tampil(h.pesan, 'galat');
		}
		const okToko = toko.ubah((x) => {
			if (h.pelangganBaru) x.pelanggan.push(h.pelangganBaru);
			x.tiket.push(h.tiket);
		});
		if (!okToko) return void (proses = false);
		const okBooking = toko.ubahPermintaan((daftar) => {
			const i = daftar.findIndex((x) => x.id === kini.id);
			if (i >= 0) daftar[i] = h.permintaan;
		});
		if (!okBooking) {
			// Status booking gagal disimpan: tiketnya ditarik lagi supaya tidak ada tiket tanpa booking.
			toko.ubah((x) => {
				x.tiket = x.tiket.filter((t) => t.id !== h.tiket.id);
				if (h.pelangganBaru) x.pelanggan = x.pelanggan.filter((c) => c.id !== h.pelangganBaru!.id);
			});
			return void (proses = false);
		}
		proses = false;
		toast.tampil(
			`Booking ${kini.kode} jadi tiket ${h.tiket.nomor}. ${kini.nama} langsung mendapat kabar.`,
			'ok'
		);
		goto(`/tiket/${h.tiket.nomor}`, { replaceState: true });
	}

	// ---------- Tolak ----------
	let sheetTolak = $state(false);
	let alasan = $state('');
	let galatAlasan = $state<string | null>(null);
	const ALASAN_CEPAT = ['Unit sedang diservis', 'Tanggal itu sudah penuh', 'Data jaminan kurang jelas'];
	function tolak(e: SubmitEvent) {
		e.preventDefault();
		if (!p) return;
		let hasil: ReturnType<typeof tolakPermintaan> | null = null;
		const ok = toko.ubahPermintaan((daftar) => {
			const i = daftar.findIndex((x) => x.id === p.id);
			if (i < 0) return;
			hasil = tolakPermintaan(daftar[i], alasan, toko.sekarang);
			if (hasil.ok) daftar[i] = hasil.permintaan;
		});
		const h = hasil as ReturnType<typeof tolakPermintaan> | null;
		if (!ok || !h) return;
		if (!h.ok) return void (galatAlasan = h.pesan);
		sheetTolak = false;
		toast.tampil(`Booking ${p.kode} ditolak. ${p.nama} langsung mendapat kabar beserta alasannya.`, 'ok');
	}
</script>

<svelte:head><title>{p ? `Booking ${p.kode}` : 'Booking tidak ditemukan'} · Sewain</title></svelte:head>

<div class="halaman mx-auto w-full max-w-[760px]">
	<header class="flex items-center gap-2">
		<button
			type="button"
			aria-label="Kembali"
			onclick={() => (history.length > 1 ? history.back() : goto('/hari-ini'))}
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</button>
		<h1 class="m-0 flex-1 text-h2">Booking <span class="font-mono">{page.params.kode}</span></h1>
		{#if p}
			{@const s = statusBooking(p, toko.sekarang)}
			<span class="rounded-tag border-[1.5px] px-2 py-0.5 text-ket font-bold {NADA[s.nada]}">{s.label}</span>
		{/if}
	</header>

	{#if !p}
		<EmptyState
			ikon="tiket"
			judul="Booking tidak ditemukan"
			teks="Kode ini tidak ada di toko ini. Buka dari Meja sewa."
		>
			{#snippet aksi()}<Button ukuran="sedang" href="/hari-ini">Ke meja sewa</Button>{/snippet}
		</EmptyState>
	{:else}
		<section
			aria-labelledby="judul-penyewa"
			class="flex flex-col gap-2 rounded-lg border border-ln bg-sf p-4"
		>
			<h2 id="judul-penyewa" class="label-seksi m-0 font-normal">Penyewa · dari aplikasi</h2>
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div class="min-w-0">
					<p class="m-0 text-judul font-semibold">{p.nama}</p>
					<p class="m-0 font-mono text-kecil text-mu">{p.wa}</p>
				</div>
				<Button
					varian="sekunder"
					ukuran="sedang"
					href={tautanWa(p.wa, `Halo ${p.nama}, ini ${d.toko.nama} soal booking ${p.kode}.`)}
					target="_blank"
					rel="noopener"
				>
					<Ikon nama="wa" ukuran={16} />Chat
				</Button>
			</div>
			{#if lama}
				<p class="m-0 text-kecil text-tx-2">
					Pelanggan lama: <span class="font-mono">{riwayat.length}</span> sewa{#if pernahTelat}, <span
							class="font-semibold text-late-ink"
						>
							telat {pernahTelat} kali
						</span>{/if}.
					{#if lama.catatan}<span class="text-mu">Catatan: {lama.catatan}</span>{/if}
				</p>
			{:else}
				<p class="m-0 text-kecil text-tx-2">Penyewa baru. Pastikan jaminannya cocok saat barang diambil.</p>
			{/if}
		</section>

		<section aria-labelledby="judul-barang" class="rounded-lg border border-ln bg-sf">
			<h2 id="judul-barang" class="label-seksi m-0 px-4 pt-3.5 font-normal">Barang dan jadwal</h2>
			<div class="flex gap-3 px-4 py-3">
				<Foto src={fotoTiket(p, d)} alt="" sizes="64px" class="size-16 shrink-0 rounded-sm" />
				<div class="min-w-0">
					<p class="m-0 text-sedang font-bold">{namaBarang(p, d)}</p>
					<p class="m-0 font-mono text-ket text-mu">{kodeBarang(p, d)}</p>
				</div>
			</div>
			<dl class="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 px-4 pb-3 text-kecil">
				<dt class="text-mu">Ambil</dt>
				<dd class="m-0 font-mono">{waktu(p.ambil)}</dd>
				<dt class="text-mu">Janji balik</dt>
				<dd class="m-0 font-mono">{waktu(p.janjiBalik)}</dd>
				<dt class="text-mu">Jaminan</dt>
				<dd class="m-0">{p.jaminan} a.n. {p.nama}</dd>
				{#if p.catatan}<dt class="text-mu">Catatan</dt>
					<dd class="m-0">{p.catatan}</dd>{/if}
				<dt class="text-mu">Diajukan</dt>
				<dd class="m-0 font-mono">{waktu(p.dibuatPada)}</dd>
			</dl>
			<div aria-hidden="true" class="sobekan" style="--lubang: var(--bg)"></div>
			<ul class="m-0 flex list-none flex-col gap-1 px-4 pt-3 font-mono text-ket text-tx-2">
				{#each baris as b (b.ref)}<li class="flex justify-between gap-3">
						<span>{b.label}</span><span>{rupiah(b.jumlah)}</span>
					</li>{/each}
			</ul>
			<div class="flex items-baseline justify-between gap-3 px-4 pt-1.5 pb-3">
				<span class="text-kecil text-mu">Total sewa</span>
				<span class="font-mono text-besar font-semibold whitespace-nowrap">{rupiah(total)}</span>
			</div>
		</section>

		{#if st === 'menunggu'}
			{#if bentrok.length}
				<div
					role="alert"
					class="flex flex-col gap-1 rounded-md border border-late-line bg-late-soft p-3 text-label text-late-ink"
				>
					<p class="m-0 flex items-center gap-1.5 font-bold">
						<Ikon nama="seru" ukuran={16} tebal={2.2} />Tidak bisa diterima, ada barang yang bentrok:
					</p>
					<ul class="m-0 pl-6">
						{#each bentrok as b (b.item.unitId ?? b.item.paketId)}
							<li>
								{namaBarang({ item: [b.item] }, d)}: {teksAlasan(b.alasan, d, Date.parse(p.ambil)).teks}
							</li>
						{/each}
					</ul>
					<p class="m-0">Tolak dengan alasannya supaya penyewa bisa memilih tanggal lain.</p>
				</div>
			{/if}
			<div class="flex flex-wrap gap-2">
				<Button onclick={terima} disabled={proses || bentrok.length > 0} class="flex-1">
					{proses ? 'Menyimpan…' : 'Terima, jadikan tiket'}
				</Button>
				<Button varian="bahaya" onclick={() => ((sheetTolak = true), (galatAlasan = null))}>Tolak</Button>
			</div>
			<p class="m-0 text-ket text-mu">
				Barang ditahan untuk {p.nama} sampai kamu menjawab. Kalau belum dijawab sampai jam ambil, booking gugur
				sendiri.
			</p>
		{:else}
			<p class="m-0 rounded-lg bg-sf-2 px-4 py-3 text-kecil text-tx-2" role="status">
				{#if st === 'diterima'}
					Sudah diterima{#if tiket}&nbsp;menjadi <a
							href="/tiket/{tiket.nomor}"
							class="font-mono font-semibold text-link"
						>
							{tiket.nomor}
						</a>{/if}.
				{:else if st === 'ditolak'}
					Ditolak: {p.alasanTolak}.
				{:else if st === 'dibatalkan'}
					Dibatalkan oleh {p.nama}. Barangnya sudah dilepas.
				{:else}
					Gugur karena tidak dijawab sampai jam ambil.
				{/if}
			</p>
		{/if}

		<Sheet bind:buka={sheetTolak} judul="Tolak booking {p.kode}">
			<form id="form-tolak" novalidate onsubmit={tolak} class="flex flex-col gap-3">
				<div class="flex flex-wrap gap-1.5" role="group" aria-label="Alasan cepat">
					{#each ALASAN_CEPAT as a (a)}
						<button
							type="button"
							aria-pressed={alasan === a}
							onclick={() => ((alasan = a), (galatAlasan = null))}
							class="h-9 rounded-tag border px-3 text-label font-semibold {alasan === a
								? 'border-chip-on bg-chip-on text-chip-on-tx'
								: 'border-ln-2 text-tx hover:bg-slot'}"
						>
							{a}
						</button>
					{/each}
				</div>
				<div class="flex flex-col gap-1.5">
					<label for="alasan" class="text-label font-semibold">Alasan untuk {p.nama}</label>
					<textarea
						id="alasan"
						bind:value={alasan}
						rows="2"
						maxlength="160"
						aria-invalid={galatAlasan ? 'true' : undefined}
						aria-describedby={galatAlasan ? 'alasan-err' : undefined}
						class="rounded-md border-[1.5px] bg-sf px-3.5 py-2.5 text-isi text-tx {galatAlasan
							? 'border-err'
							: 'border-ln-2'}"></textarea>
					{#if galatAlasan}<span id="alasan-err" role="alert" class="text-ket font-semibold text-err-ink">
							{galatAlasan}
						</span>{/if}
				</div>
			</form>
			{#snippet aksi()}
				<Button varian="sekunder" ukuran="sedang" onclick={() => (sheetTolak = false)}>Batal</Button>
				<Button varian="bahaya" ukuran="sedang" type="submit" form="form-tolak">Tolak booking</Button>
			{/snippet}
		</Sheet>
	{/if}
</div>

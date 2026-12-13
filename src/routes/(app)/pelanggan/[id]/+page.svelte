<script lang="ts">
	import { page } from '$app/state';
	import { hitungTagihan, statusTiket } from '$lib/domain/aturan';
	import { jam, rupiah, tanggal, tautanWa } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { namaBarang } from '$lib/tampil';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';

	const d = $derived(toko.data!);
	const p = $derived(toko.pelanggan(page.params.id ?? ''));
	const riwayat = $derived(
		p
			? d.tiket
					.filter((t) => t.pelangganId === p.id)
					.sort((a, b) => Date.parse(b.ambil) - Date.parse(a.ambil))
			: []
	);
	let catatan = $state(toko.pelanggan(page.params.id ?? '')?.catatan ?? '');

	function simpan(e: SubmitEvent) {
		e.preventDefault();
		if (!p) return;
		if (catatan.length > 300)
			return toast.tampil('Catatan maksimal 300 karakter. Ringkas sedikit lagi.', 'galat');
		if (toko.ubah((x) => (x.pelanggan.find((y) => y.id === p.id)!.catatan = catatan.trim() || undefined)))
			toast.tampil('Catatan pelanggan tersimpan.', 'ok');
	}
</script>

<svelte:head><title>{p?.nama ?? 'Pelanggan'} · Sewain</title></svelte:head>

<div class="halaman max-w-[720px]! lg:mx-0! lg:max-w-none!">
	<header class="flex items-center gap-2">
		<a
			href="/pelanggan"
			aria-label="Kembali ke pelanggan"
			class="-ml-3 flex size-11 items-center justify-center rounded-md text-tx"
		>
			<Ikon nama="kiri" ukuran={22} tebal={2} />
		</a>
		<h1 class="m-0 flex-1 text-h2">
			{p?.nama ?? 'Pelanggan tidak ditemukan'}
		</h1>
	</header>
	{#if !p}
		<EmptyState
			ikon="pelanggan"
			judul="Pelanggan tidak ditemukan"
			teks="Mungkin datanya sudah direset. Kembali ke daftar pelanggan."
		/>
	{:else}
		<div
			class="flex flex-col gap-[18px] lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-8"
		>
			<div class="flex flex-col gap-[18px] lg:sticky lg:top-6">
				<div class="flex flex-wrap items-center gap-2">
					<span class="font-mono text-kecil">{p.wa}</span>
					<Button
						varian="sekunder"
						ukuran="sedang"
						href={tautanWa(p.wa, `Halo ${p.nama}, ini ${d.toko.nama}.`)}
						target="_blank"
						rel="noopener"
					>
						<Ikon nama="wa" ukuran={16} />Chat WA
					</Button>
				</div>
				<form onsubmit={simpan} class="flex flex-col gap-1.5">
					<label for="catatan" class="text-label font-semibold">Catatan</label>
					<textarea
						id="catatan"
						bind:value={catatan}
						rows="3"
						maxlength="300"
						placeholder="contoh: sering telat, minta pengingat H-1"
						class="rounded-md border-[1.5px] border-ln-2 bg-sf p-3 text-kecil"></textarea>
					<div class="flex items-center justify-between">
						<span class="text-ket text-mu">{catatan.length}/300</span><Button
							type="submit"
							ukuran="sedang"
							varian="sekunder"
						>
							Simpan catatan
						</Button>
					</div>
				</form>
			</div>
			<section aria-labelledby="judul-riwayat" class="flex flex-col gap-2">
				<h2 id="judul-riwayat" class="label-seksi m-0 font-normal">Riwayat sewa · {riwayat.length}</h2>
				<ul class="m-0 flex list-none flex-col p-0" use:stagger>
					{#each riwayat as t (t.id)}
						{@const s = statusTiket(t, toko.sekarang, d.toko.toleransiMenit)}
						<li class="border-t border-ln last:border-b">
							<a
								href="/tiket/{t.nomor}"
								class="flex flex-col gap-0.5 py-2.5 text-tx no-underline hover:bg-slot"
							>
								<span class="flex justify-between gap-2 text-kecil">
									<span class="font-semibold">{namaBarang(t, d)}</span><span class="font-mono text-ket">
										{rupiah(hitungTagihan(t.tagihan, []).total)}
									</span>
								</span>
								<span class="text-ket text-mu">
									<span class="font-mono">{t.nomor} · {tanggal(t.ambil)} {jam(t.ambil)}</span> · {s ===
									'telat'
										? 'belum kembali'
										: s === 'di-luar'
											? 'di luar'
											: s}{t.tagihan.some((b) => b.jenis === 'telat') ? ' · pernah telat' : ''}
								</span>
							</a>
						</li>
					{/each}
				</ul>
			</section>
		</div>
	{/if}
</div>

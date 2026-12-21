<script lang="ts">
	import { penyewa } from '$lib/stores/penyewa.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Foto from '$lib/ui/Foto.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';

	// M9: pilih toko. Sewain versi lomba hanya mengenal toko yang terdaftar di browser ini.
	const daftar = $derived(
		penyewa.toko.map((t) => ({
			d: t.data,
			unit: t.data.units.filter((u) => u.status === 'aktif'),
			foto: t.data.units.flatMap((u) => u.foto.slice(0, 1)).slice(0, 3)
		}))
	);
</script>

<svelte:head><title>Cari barang · Sewain</title></svelte:head>

<div class="halaman">
	<div>
		<p class="label-seksi m-0">Cari barang</p>
		<h1 class="m-0 mt-1 text-h1">Pilih toko rental</h1>
		<p class="m-0 mt-1.5 text-kecil text-mu">
			Lihat barang yang bisa disewa, pilih tanggal, lalu ajukan booking.
		</p>
	</div>

	{#if daftar.length}
		<ul class="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
			{#each daftar as x (x.d.toko.id)}
				<li>
					<a
						href="/sewa/toko/{x.d.toko.id}"
						class="flex flex-col gap-3 rounded-xl border border-ln bg-sf p-4 text-tx no-underline hover:border-ln-2"
					>
						<div class="grid grid-cols-3 gap-1.5" aria-hidden="true">
							{#each x.foto as f (f)}<Foto
									src={f}
									alt=""
									sizes="160px"
									class="aspect-[4/3] rounded-sm"
								/>{/each}
						</div>
						<div class="flex items-end justify-between gap-3">
							<div class="min-w-0">
								<p class="m-0 text-judul font-semibold">{x.d.toko.nama}</p>
								<p class="m-0 text-kecil text-mu">
									{x.d.toko.area || 'Alamat belum diisi'} · buka
									<span class="font-mono">{x.d.toko.jamBuka}-{x.d.toko.jamTutup}</span>
								</p>
								<p class="m-0 font-mono text-ket text-tx-2">
									{x.unit.length} unit · {x.d.paket.length} paket
								</p>
							</div>
							<span class="text-mu"><Ikon nama="kanan" ukuran={18} /></span>
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<EmptyState
			judul="Belum ada toko"
			teks="Toko rental yang memakai Sewain di browser ini akan tampil di sini."
		/>
	{/if}
</div>

<script lang="ts">
	import { permintaanMenunggu } from '$lib/domain/pengingat';
	import { jam, tanggalSingkat } from '$lib/format';
	import { fadeMasuk } from '$lib/motion';
	import { toko } from '$lib/stores/toko.svelte';
	import { fotoTiket, namaBarang } from '$lib/tampil';
	import Foto from '../Foto.svelte';
	import Ikon from '../Ikon.svelte';

	// M9: booking dari aplikasi penyewa yang menunggu jawaban, paling lama dulu. Kosong berarti tidak tampil.
	const d = $derived(toko.data!);
	const daftar = $derived(permintaanMenunggu(toko.permintaan, toko.sekarang));
</script>

{#if daftar.length}
	<section use:fadeMasuk aria-labelledby="judul-permintaan" class="flex flex-col gap-2">
		<h2 id="judul-permintaan" class="label-seksi m-0 font-normal">Permintaan booking · {daftar.length}</h2>
		<ul class="m-0 flex list-none flex-col gap-2 p-0">
			{#each daftar as p (p.id)}
				<li>
					<a
						href="/permintaan/{p.kode}"
						data-permintaan={p.kode}
						class="flex items-center gap-3 rounded-md border-[1.5px] border-dotted border-tx-2 bg-sf px-3 py-2.5 text-tx no-underline hover:bg-sf-2"
					>
						<Foto src={fotoTiket(p, d)} alt="" sizes="44px" class="size-11 shrink-0 rounded-sm" />
						<span class="flex min-w-0 flex-1 flex-col">
							<span class="truncate text-kecil font-semibold">{p.nama} · {namaBarang(p, d, true)}</span>
							<span class="font-mono text-ket text-mu">
								{p.kode} · {tanggalSingkat(p.ambil)}
								{jam(p.ambil)} sampai {tanggalSingkat(p.janjiBalik)}
							</span>
						</span>
						<span class="flex items-center gap-1 text-label font-semibold text-link">
							Tinjau<span class="sr-only"> booking {p.kode}</span><Ikon nama="kanan" ukuran={15} tebal={2} />
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

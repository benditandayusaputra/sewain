<script lang="ts">
	import manifest from '../../../design/foto-manifest.json';
	import { sesi } from '$lib/stores/sesi.svelte';
	import Ikon from '$lib/ui/Ikon.svelte';
	import Logo from '$lib/ui/Logo.svelte';
	import TombolTema from '$lib/ui/TombolTema.svelte';

	// Halaman Tentang: bisa dibuka tanpa masuk. Kredit foto diambil langsung dari manifest.
	const foto = manifest.foto as {
		file: string;
		nama: string;
		slot: string;
		sumber: string | null;
		url_halaman: string | null;
		fotografer: string | null;
		lisensi: string | null;
		catatan?: string;
	}[];
	const PUSTAKA = [
		['SvelteKit, Svelte', 'MIT'],
		['Tailwind CSS', 'MIT'],
		['Lucide (@lucide/svelte)', 'ISC'],
		['GSAP 3 + Flip', 'Standard "No Charge" GSAP License (gratis, bukan lisensi OSI)'],
		['Instrument Sans, Bricolage Grotesque, Geist Mono (Fontsource)', 'SIL Open Font License 1.1'],
		['three.js (katalog 3D, model dibuat sendiri)', 'MIT'],
		['sharp (skrip foto, tidak ikut ke browser)', 'Apache-2.0'],
		['Vitest, Playwright, axe-core (pengujian)', 'MIT, Apache-2.0, MPL-2.0']
	];
</script>

<svelte:head><title>Tentang · Sewain</title></svelte:head>

<main id="konten" class="mx-auto flex max-w-[880px] flex-col gap-6 px-5 pt-4 pb-16 lg:pt-10">
	<header class="flex items-center justify-between">
		<a href={sesi.akun ? '/hari-ini' : sesi.penyewa ? '/sewa' : '/masuk'} class="text-tx no-underline">
			<Logo />
		</a>
		<TombolTema />
	</header>
	<div class="flex flex-col gap-2">
		<a
			href={sesi.akun ? '/pengaturan' : sesi.penyewa ? '/sewa' : '/masuk'}
			class="flex items-center gap-1 self-start text-label font-semibold text-link no-underline hover:underline"
		>
			<Ikon nama="kiri" ukuran={16} tebal={2} />Kembali
		</a>
		<h1 class="m-0 text-h1">Tentang Sewain</h1>
		<p class="m-0 max-w-[62ch] text-isi leading-relaxed text-tx-2">
			Sewain adalah meja sewa digital untuk toko rental kamera kecil: jadwal per unit, cek kelengkapan per
			komponen saat serah terima, foto kondisi berdampingan, denda telat yang terhitung sendiri, dan balik
			modal per unit. Dibuat untuk AXIS 2026 Frontend Development Competition, Kategori A.
		</p>
		<p class="m-0 max-w-[62ch] text-label text-mu">
			Semua data disimpan di browser (localStorage). Akun dan kata sandi hanya simulasi: kata sandi disimpan
			sebagai hash SHA-256, bukan keamanan sungguhan.
		</p>
	</div>

	<section aria-labelledby="judul-pustaka" class="flex flex-col gap-2">
		<h2 id="judul-pustaka" class="label-seksi m-0 font-normal">Pustaka dan lisensi</h2>
		<table class="w-full border-collapse text-kecil">
			<thead>
				<tr class="text-left text-ket text-mu">
					<th class="py-1.5 font-semibold" scope="col">Pustaka</th><th
						class="py-1.5 font-semibold"
						scope="col"
					>
						Lisensi
					</th>
				</tr>
			</thead>
			<tbody>
				{#each PUSTAKA as [n, l] (n)}<tr class="border-t border-ln">
						<td class="py-2 pr-3">{n}</td><td class="py-2 text-tx-2">{l}</td>
					</tr>{/each}
				<tr class="border-t border-ln">
					<td class="py-2 pr-3">Logo, ilustrasi, desain antarmuka</td><td class="py-2 text-tx-2">
						Karya sendiri tim
					</td>
				</tr>
			</tbody>
		</table>
	</section>

	<section aria-labelledby="judul-foto" class="flex flex-col gap-2">
		<h2 id="judul-foto" class="label-seksi m-0 font-normal">Kredit foto contoh · {foto.length}</h2>
		<p class="m-0 text-label text-mu">
			Foto produk diambil dari sumber berlisensi bebas. Foto Wikimedia Commons berlisensi CC BY atau CC BY-SA
			wajib dicantumkan namanya.
		</p>
		<div class="overflow-x-auto">
			<table class="w-full min-w-[640px] border-collapse text-label">
				<thead>
					<tr class="text-left text-ket text-mu">
						<th class="py-1.5 font-semibold" scope="col">Berkas</th><th
							class="py-1.5 font-semibold"
							scope="col"
						>
							Barang
						</th><th class="py-1.5 font-semibold" scope="col">Fotografer</th><th
							class="py-1.5 font-semibold"
							scope="col"
						>
							Lisensi
						</th><th class="py-1.5 font-semibold" scope="col">Sumber</th>
					</tr>
				</thead>
				<tbody>
					{#each foto as f (f.file)}
						<tr class="border-t border-ln align-top">
							<td class="py-2 pr-3 font-mono text-ket">{f.file.replace('static/foto/', '')}</td>
							<td class="py-2 pr-3">{f.nama}{f.catatan ? '*' : ''}</td>
							<td class="py-2 pr-3">{f.fotografer ?? 'belum diisi'}</td>
							<td class="py-2 pr-3">{f.lisensi ?? 'belum diisi'}</td>
							<td class="py-2">
								{#if f.url_halaman}<a
										href={f.url_halaman}
										target="_blank"
										rel="noopener"
										class="font-semibold text-link"
									>
										{f.sumber}
									</a>{:else}{f.sumber ?? '-'}{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="m-0 text-ket text-mu">
			* Foto produk sejenis, bukan model yang persis sama. Daftar lengkap juga ada di <a
				href="/foto/KREDIT.md"
				class="text-link underline"
			>
				foto/KREDIT.md
			</a>.
		</p>
	</section>
</main>

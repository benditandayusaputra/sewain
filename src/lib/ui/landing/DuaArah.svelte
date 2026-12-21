<script lang="ts">
	import Ikon from '../Ikon.svelte';
	import Stempel from '../Stempel.svelte';

	// Halaman depan, bagian 03: toko dan penyewa melihat tiket yang sama (M9). Gerak L9 di landing.ts:
	// kartu booking muncul di HP penyewa, titik sinkron menyeberang, lalu kabar muncul di HP toko.
	let { oncoba }: { oncoba: () => void } = $props();

	const KEJADIAN = [
		{
			ikon: 'tiket',
			judul: 'Penyewa mengajukan booking',
			penyewa: 'BK-0002 menunggu konfirmasi, barang ditahan',
			toko: 'Permintaan booking baru dari Dimas'
		},
		{
			ikon: 'centang',
			judul: 'Toko menerima',
			penyewa: 'Diterima jadi SW-1219, tambah ke kalender HP',
			toko: 'Tiket masuk kalender rak, nomor urut sendiri'
		},
		{
			ikon: 'lonceng',
			judul: 'Menjelang jam balik',
			penyewa: 'Kembali paling lambat 2 jam lagi, cek baterai ×2',
			toko: 'Tombol Ingatkan lewat WhatsApp'
		},
		{
			ikon: 'meja',
			judul: 'Barang kembali',
			penyewa: 'Nota lunas, KTP dikembalikan',
			toko: 'Terima barang, cap LUNAS, unit kembali ke rak'
		}
	] as const;
</script>

<section id="dua-arah" data-sinkron aria-labelledby="judul-dua-arah" class="relative scroll-mt-16 bg-bg">
	<div
		class="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:px-12 lg:py-28"
	>
		<div class="flex flex-col gap-6">
			<div data-muncul>
				<p class="label-seksi m-0">03 · Dua arah</p>
				<h2 id="judul-dua-arah" class="m-0 mt-3 text-layar text-tx">
					Toko dan penyewa melihat tiket yang sama.
				</h2>
				<p class="m-0 mt-4 max-w-[480px] text-pengantar text-tx-2">
					Penyewa booking dari HP, toko menjawab dari meja. Begitu salah satu bergerak, yang lain langsung
					tahu. Tidak perlu saling bertanya lewat chat.
				</p>
			</div>
			<ol class="m-0 flex list-none flex-col gap-3 p-0">
				{#each KEJADIAN as k, i (k.judul)}
					<li data-muncul class="grid grid-cols-[36px_minmax(0,1fr)] gap-3">
						<span
							aria-hidden="true"
							class="flex size-9 items-center justify-center rounded-full border-2 border-pri bg-sf text-tx"
						>
							<Ikon nama={k.ikon} ukuran={17} />
						</span>
						<div class="flex flex-col gap-1">
							<h3 class="m-0 text-sedang font-bold"><span class="sr-only">{i + 1}. </span>{k.judul}</h3>
							<p class="m-0 text-kecil text-tx-2">
								<span class="font-mono text-seksi tracking-caps text-mu uppercase">Penyewa</span>
								{k.penyewa}
							</p>
							<p class="m-0 text-kecil text-tx-2">
								<span class="font-mono text-seksi tracking-caps text-mu uppercase">Toko</span>
								{k.toko}
							</p>
						</div>
					</li>
				{/each}
			</ol>
			<div data-muncul class="flex flex-wrap items-center gap-3">
				<button
					type="button"
					onclick={oncoba}
					class="inline-flex h-[52px] items-center gap-1.5 rounded-btn border border-ln-2 px-5 text-sedang font-semibold text-tx hover:bg-slot"
				>
					Coba sebagai penyewa <Ikon nama="kanan" ukuran={18} />
				</button>
				<a href="/daftar/penyewa" class="text-kecil font-semibold text-link">Daftar sebagai penyewa</a>
			</div>
		</div>

		<!-- Dua HP: penyewa (kiri) dan toko (kanan), dengan titik sinkron di antaranya. -->
		<div
			role="img"
			aria-label="Ilustrasi dua HP. Di HP penyewa, Dimas mengajukan booking DJI Osmo Pocket 3 dengan kode BK-0002 yang menunggu konfirmasi. Di HP toko Rana Kamera, permintaan booking dari Dimas muncul dengan tombol Tinjau."
			class="relative mx-auto grid w-full max-w-[560px] grid-cols-2 items-center gap-6 sm:gap-10"
		>
			{#each ['penyewa', 'toko'] as sisi (sisi)}
				<div
					class="relative rounded-xl border border-ln-2 bg-sf p-2 shadow-[0_40px_80px_-40px_color-mix(in_oklab,var(--tx)_45%,transparent)] {sisi ===
					'toko'
						? 'translate-y-8'
						: ''}"
				>
					<div class="flex min-h-[300px] flex-col gap-2.5 rounded-lg bg-bg p-3 sm:min-h-[340px]">
						<div class="flex items-center justify-between">
							<span class="font-mono text-mikro tracking-caps text-mu uppercase">
								{sisi === 'penyewa' ? 'Sewaku · Dimas' : 'Rana Kamera'}
							</span>
							<span class="font-mono text-mikro text-mu">18.55</span>
						</div>
						{#if sisi === 'penyewa'}
							<p class="m-0 font-display text-label leading-tight font-bold text-tx">
								Booking terkirim ke Rana Kamera.
							</p>
							<div data-sinkron-penyewa class="flex flex-col gap-1.5 rounded-lg border border-ln bg-sf p-2.5">
								<span class="text-ket font-semibold text-tx">DJI Osmo Pocket 3</span>
								<span class="font-mono text-mikro text-mu">BK-0002 · Sel 22 sampai Kam 24</span>
								<span
									class="self-start rounded-xs border-[1.5px] border-tx px-1 font-mono text-mikro font-semibold tracking-caps text-tx uppercase"
								>
									Menunggu konfirmasi
								</span>
							</div>
							<div class="flex flex-col gap-1 rounded-lg border border-late-line bg-late-soft p-2.5">
								<span class="font-mono text-mikro font-semibold tracking-caps text-late-ink uppercase">
									Lewat jam balik
								</span>
								<span class="text-ket text-late-ink">SW-1207, denda saat ini Rp 30.000</span>
							</div>
						{:else}
							<p class="m-0 font-display text-label leading-tight font-bold text-tx">
								3 barang kembali hari ini.
							</p>
							<div
								data-sinkron-toko
								class="flex flex-col gap-1.5 rounded-lg border-[1.5px] border-dotted border-tx-2 bg-sf p-2.5"
							>
								<span class="font-mono text-mikro tracking-caps text-mu uppercase">
									Permintaan booking · 1
								</span>
								<span class="text-ket font-semibold text-tx">Dimas · Osmo Pocket 3</span>
								<span class="self-end text-ket font-semibold text-link">Tinjau</span>
							</div>
							<div class="flex items-center justify-between rounded-lg border border-ln bg-sf p-2.5">
								<span class="text-ket text-tx">SW-1207 · Dimas</span>
								<Stempel warna="ok" putar={-6} ukuran={9}>Lunas</Stempel>
							</div>
						{/if}
					</div>
				</div>
			{/each}
			<span
				aria-hidden="true"
				class="pointer-events-none absolute top-1/2 left-1/2 h-0.5 w-10 -translate-x-1/2 border-t-2 border-dashed border-ln-2 sm:w-16"
			></span>
			<span
				data-sinkron-titik
				aria-hidden="true"
				class="pointer-events-none absolute top-1/2 left-1/2 -mt-[5px] -ml-[5px] size-2.5 rounded-full bg-pri"
			></span>
		</div>
	</div>
</section>

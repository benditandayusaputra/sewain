<script lang="ts">
	import { susunKalender } from '$lib/domain/kalender';
	import { awalHari, hariKe } from '$lib/domain/waktu';
	import { tanggalSingkat } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { RAK_LABEL } from '$lib/nav';
	import { toko } from '$lib/stores/toko.svelte';
	import KodeUnit from '$lib/ui/KodeUnit.svelte';
	import KepalaHp from '$lib/ui/shell/KepalaHp.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';

	// Versi ringkas kalender per unit untuk HP: 7 hari, satu baris kotak per hari.
	const JUMLAH = 7;
	const hariIni = $derived(hariKe(toko.sekarang));
	const baris = $derived(susunKalender(toko.konteks, toko.nama, hariIni, JUMLAH));
	let terbuka = $state<string | null>(null);

	const hari = $derived(Array.from({ length: JUMLAH }, (_, i) => awalHari(hariIni + i) + 43_200_000));
	const WARNA = {
		'di-luar': 'bg-rent',
		dipesan: 'border-[1.5px] border-dashed border-book',
		telat: 'bg-late',
		paket: 'bg-hatch',
		diajukan: 'border-[1.5px] border-dotted border-tx-2'
	} as const;
	const TEKS = {
		'di-luar': 'di luar',
		dipesan: 'dipesan',
		telat: 'belum kembali',
		paket: 'tertahan',
		diajukan: 'diajukan, menunggu jawaban'
	} as const;
</script>

<svelte:head><title>Jadwal · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaHp>
		{#snippet kiri()}<h1 class="m-0 text-h1">Jadwal</h1>{/snippet}
	</KepalaHp>
	<KepalaDesktop />
	<h1 class="m-0 hidden text-h1 lg:block">Jadwal per unit</h1>
	<p class="m-0 -mt-2 text-label text-mu">
		7 hari mulai hari ini. Tekan unit untuk melihat siapa yang memegangnya. <a
			href="/kalender"
			class="font-semibold text-link no-underline hover:underline"
		>
			Buka kalender penuh
		</a>
	</p>

	<div
		class="grid grid-cols-[1fr_repeat(7,28px)] items-end gap-x-1 font-mono text-mikro text-mu"
		aria-hidden="true"
	>
		<span></span>
		{#each hari as h, i (i)}<span class="text-center {i === 0 ? 'font-semibold text-pri-ink' : ''}">
				{i === 0 ? 'INI' : tanggalSingkat(h).split(' ')[1]}
			</span>{/each}
	</div>

	{#each Object.entries(RAK_LABEL) as [rak, label] (rak)}
		{@const isi = baris.filter((b) => b.rak === rak)}
		{#if isi.length}
			<section aria-label={label} class="flex flex-col">
				<h2 class="label-seksi m-0 border-b border-ln pb-1 font-normal">{label}</h2>
				<ul class="m-0 list-none p-0" use:stagger>
					{#each isi as r (r.id)}
						{@const sel = Array.from({ length: JUMLAH }, (_, i) =>
							r.bar.find((b) => i >= b.dari && i <= b.sampai)
						)}
						<li class="border-b border-ln-soft">
							<button
								type="button"
								aria-expanded={terbuka === r.id}
								onclick={() => (terbuka = terbuka === r.id ? null : r.id)}
								class="grid min-h-12 w-full grid-cols-[1fr_repeat(7,28px)] items-center gap-x-1 py-1.5 text-left text-tx"
							>
								<span class="flex min-w-0 items-center gap-2">
									<KodeUnit kode={r.kode} /><span class="truncate text-label font-semibold">{r.nama}</span>
								</span>
								{#each sel as b, i (i)}
									<span
										aria-hidden="true"
										class="h-5 rounded-xs {b ? WARNA[b.jenis] : 'bg-slot'} {i === 0
											? 'outline-2 outline-offset-1 outline-pri/40'
											: ''}"
									></span>
								{/each}
								<span class="sr-only">
									{r.bar.length
										? r.bar.map((b) => `${TEKS[b.jenis]} ${b.label}`).join(', ')
										: 'kosong 7 hari ke depan'}
								</span>
							</button>
							{#if terbuka === r.id}
								<ul class="m-0 mb-2 flex list-none flex-col gap-1 p-0 pl-2 text-label">
									{#each r.bar as b, j (j)}
										<li>
											<a
												href={b.permintaan
													? `/permintaan/${b.permintaan.kode}`
													: b.tiket
														? `/tiket/${b.tiket.nomor}`
														: '/servis'}
												class="flex items-center gap-2 text-tx no-underline hover:underline"
											>
												<span class="h-2.5 w-4 shrink-0 rounded-xs {WARNA[b.jenis]}"></span>
												<span class="flex-1">{b.label} · {TEKS[b.jenis]}</span>
												<span class="font-mono text-ket text-mu">
													{tanggalSingkat(hari[b.dari])}{b.sampai > b.dari
														? ` sampai ${tanggalSingkat(hari[b.sampai])}`
														: ''}
												</span>
											</a>
										</li>
									{:else}
										<li class="text-mu">Di rak, bisa disewa 7 hari ke depan.</li>
									{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{/each}

	<ul class="m-0 flex list-none flex-wrap gap-3.5 p-0 text-ket text-mu" aria-label="Keterangan warna">
		<li class="flex items-center gap-1.5"><span class="h-2 w-3.5 rounded-xs bg-rent"></span>Di luar</li>
		<li class="flex items-center gap-1.5">
			<span class="h-2 w-3.5 rounded-xs border-[1.5px] border-dashed border-book"></span>Dipesan
		</li>
		<li class="flex items-center gap-1.5">
			<span class="h-2 w-3.5 rounded-xs bg-late"></span>Belum kembali
		</li>
		<li class="flex items-center gap-1.5"><span class="h-2 w-3.5 rounded-xs bg-hatch"></span>Tertahan</li>
		<li class="flex items-center gap-1.5">
			<span class="h-2 w-3.5 rounded-xs border-[1.5px] border-dotted border-tx-2"></span>Diajukan
		</li>
	</ul>
</div>

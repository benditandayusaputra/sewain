<script lang="ts" module>
	/** Tiket yang baru dibuat: bar-nya tumbuh sekali (A14) saat kalender berikutnya dibuka. */
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- antrean sekali pakai, bukan state tampilan
	export const barBaru = new Set<string>();
</script>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { persenBalikModal } from '$lib/domain/aturan';
	import { susunKalender, type Bar, type BarisKalender } from '$lib/domain/kalender';
	import { awalHari, hariKe } from '$lib/domain/waktu';
	import { rentangTanggal, ribu, tanggalPanjang, tglBulan } from '$lib/format';
	import { geserMinggu, tumbuh } from '$lib/motion';
	import { RAK_LABEL } from '$lib/nav';
	import { toko } from '$lib/stores/toko.svelte';
	import Ikon from '../Ikon.svelte';
	import KodeUnit from '../KodeUnit.svelte';

	let { jumlah = 10 }: { jumlah?: number } = $props();

	const hariIni = $derived(hariKe(toko.sekarang));
	let geser = $state(0);
	const hariAwal = $derived(hariIni + geser);
	let grid = $state<HTMLElement>();

	const baris = $derived(susunKalender(toko.konteks, toko.nama, hariAwal, jumlah));
	const grup = $derived.by(() => {
		const urut = ['kamera', 'lensa', 'audio-gimbal', 'paket'];
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- peta lokal di dalam $derived
		const m = new Map<string, BarisKalender[]>();
		for (const b of baris) m.set(b.rak, [...(m.get(b.rak) ?? []), b]);
		const g = [...m.entries()].sort(
			(a, b) => ((urut.indexOf(a[0]) + 99) % 99) - ((urut.indexOf(b[0]) + 99) % 99)
		);
		let i = 0;
		return g.map(([rak, daftar]) => [rak, daftar.map((r) => ({ ...r, idx: i++ }))] as const);
	});
	const persen = $derived.by(() => {
		const d = toko.data!;
		const m: Record<string, number> = {};
		for (const u of d.units) m[u.id] = Math.round(persenBalikModal(u, d.tiket, d.paket, d.units).persen);
		return m;
	});
	const baru = new Set(barBaru);
	barBaru.clear();

	function pindah(arah: 1 | -1) {
		geser += arah * 7;
		geserMinggu(grid, arah);
	}
	function keHariIni() {
		const arah = geser > 0 ? -1 : 1;
		geser = 0;
		geserMinggu(grid, arah);
	}

	// Tooltip label lengkap saat bar disorot atau difokus (label di bar bisa terpotong elipsis).
	let tip = $state<{ teks: string; x: number; y: number } | null>(null);
	const tampilTip = (e: Event, teks: string) => {
		const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
		tip = { teks, x: r.left + Math.min(r.width / 2, 120), y: r.top };
	};

	const judulKolom = (i: number) => {
		const h = hariAwal + i;
		if (h === hariIni) return 'HARI INI';
		const t = awalHari(h) + 12 * 3_600_000;
		const tgl = new Date(t).toLocaleDateString('id-ID', { day: 'numeric', timeZone: 'Asia/Jakarta' });
		return i === 0 || h === hariIni + 1
			? `${new Date(t).toLocaleDateString('id-ID', { weekday: 'short', timeZone: 'Asia/Jakarta' }).replace('.', '').toUpperCase()} ${tgl}`
			: tgl;
	};

	const JENIS_TEKS: Record<Bar['jenis'], string> = {
		'di-luar': 'sedang disewa',
		dipesan: 'dipesan',
		telat: 'belum kembali',
		paket: 'tertahan',
		diajukan: 'diajukan'
	};
	function labelAria(b: Bar, r: BarisKalender) {
		const awal = awalHari(hariAwal + b.dari) + 43_200_000;
		const akhir = awalHari(hariAwal + b.sampai) + 43_200_000;
		const waktu =
			b.dari === b.sampai ? tglBulan(awal) : `${tglBulan(awal).split(' ')[0]} sampai ${tglBulan(akhir)}`;
		const siapa = b.tiket ? toko.nama(b.tiket.pelangganId) : '';
		if (b.servis) return `${r.kode} ${r.nama}, ${b.label}, ${waktu}`;
		if (b.permintaan)
			return `${r.kode} ${r.nama}, booking diajukan ${b.permintaan.nama}, ${waktu}, menunggu jawaban, ${b.permintaan.kode}`;
		if (b.jenis === 'telat')
			return `${r.kode} ${r.nama}, belum kembali dari ${siapa}, ${b.label}, tiket ${b.tiket?.nomor}`;
		if (b.unit) return `${r.kode} ${r.nama}, tertahan karena ${b.unit.nama} disewa ${siapa}, ${waktu}`;
		return `${r.kode} ${r.nama}, ${JENIS_TEKS[b.jenis]} ${siapa}, ${waktu}, tiket ${b.tiket?.nomor}`;
	}
	const buka = (b: Bar) =>
		goto(
			b.servis ? '/servis' : b.permintaan ? `/permintaan/${b.permintaan.kode}` : `/tiket/${b.tiket?.nomor}`
		);

	// Panah kiri/kanan pindah antar bar dalam baris, atas/bawah ke bar terdekat di baris lain.
	function navigasi(e: KeyboardEvent) {
		const el = e.target as HTMLElement;
		if (
			!el.dataset.bar ||
			!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)
		)
			return;
		const semua = [...(grid?.querySelectorAll<HTMLElement>('[data-bar]') ?? [])];
		const r = Number(el.dataset.r);
		const kol = Number(el.dataset.dari);
		const sebaris = semua.filter((x) => Number(x.dataset.r) === r);
		let target: HTMLElement | undefined;
		if (e.key === 'ArrowRight') target = sebaris[sebaris.indexOf(el) + 1];
		if (e.key === 'ArrowLeft') target = sebaris[sebaris.indexOf(el) - 1];
		if (e.key === 'Home') target = sebaris[0];
		if (e.key === 'End') target = sebaris.at(-1);
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			const naik = e.key === 'ArrowUp';
			const kandidat = semua.filter((x) => (naik ? Number(x.dataset.r) < r : Number(x.dataset.r) > r));
			const rTarget = naik
				? Math.max(...kandidat.map((x) => Number(x.dataset.r)))
				: Math.min(...kandidat.map((x) => Number(x.dataset.r)));
			target = kandidat
				.filter((x) => Number(x.dataset.r) === rTarget)
				.sort((a, b) => Math.abs(Number(a.dataset.dari) - kol) - Math.abs(Number(b.dataset.dari) - kol))[0];
		}
		if (target) {
			e.preventDefault();
			target.focus();
		}
	}

	const gayaBar: Record<Bar['jenis'], string> = {
		'di-luar': 'bg-rent text-on-rent',
		dipesan: 'border-[1.5px] border-dashed border-book text-mu bg-transparent',
		telat: 'bg-late text-on-late font-bold',
		paket: 'bg-hatch text-tx',
		diajukan: 'border-[1.5px] border-dotted border-tx-2 bg-sf-2 text-tx'
	};
</script>

<section aria-label="Jadwal barang" class="min-w-0">
	<div class="flex flex-wrap items-center justify-between gap-2.5 pb-2">
		<div class="flex items-center gap-1">
			<button
				type="button"
				aria-label="Minggu sebelumnya"
				onclick={() => pindah(-1)}
				class="flex size-[34px] items-center justify-center rounded-sm text-tx hover:bg-sf"
			>
				<Ikon nama="kiri" ukuran={16} tebal={2} />
			</button>
			<h2 class="m-0 text-kecil font-bold" aria-live="polite">
				{rentangTanggal(awalHari(hariAwal) + 43_200_000, awalHari(hariAwal + jumlah - 1) + 43_200_000)}
			</h2>
			<button
				type="button"
				aria-label="Minggu berikutnya"
				onclick={() => pindah(1)}
				class="flex size-[34px] items-center justify-center rounded-sm text-tx hover:bg-sf"
			>
				<Ikon nama="kanan" ukuran={16} tebal={2} />
			</button>
			{#if geser !== 0}
				<button
					type="button"
					onclick={keHariIni}
					class="ml-1 h-[34px] rounded-sm px-2 text-ket font-semibold text-link hover:underline"
				>
					Hari ini
				</button>
			{/if}
		</div>
		<ul class="m-0 flex list-none flex-wrap gap-3.5 p-0 text-ket text-mu" aria-label="Keterangan warna">
			<li class="flex items-center gap-1.5"><span class="h-2 w-3.5 rounded-xs bg-rent"></span>Di luar</li>
			<li class="flex items-center gap-1.5">
				<span class="h-2 w-3.5 rounded-xs border-[1.5px] border-dashed border-book"></span>Dipesan
			</li>
			<li class="flex items-center gap-1.5">
				<span class="h-2 w-3.5 rounded-xs bg-late"></span>Belum kembali
			</li>
			<li class="flex items-center gap-1.5">
				<span class="h-2 w-3.5 rounded-xs bg-hatch"></span>Paket tertahan
			</li>
			<li class="flex items-center gap-1.5">
				<span class="h-2 w-3.5 rounded-xs border-[1.5px] border-dotted border-tx-2"></span>Diajukan penyewa
			</li>
		</ul>
	</div>

	<div class="overflow-x-auto">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div bind:this={grid} class="relative min-w-[640px]" onkeydown={navigasi}>
			{#if hariIni >= hariAwal && hariIni < hariAwal + jumlah}
				<div
					aria-hidden="true"
					class="pointer-events-none absolute inset-y-0 border-l-2 border-pri bg-today"
					style="left: calc(200px + (100% - 200px) * {(hariIni - hariAwal) /
						jumlah}); width: calc((100% - 200px) / {jumlah})"
				></div>
			{/if}
			<div
				class="grid h-[34px] grid-cols-[200px_1fr] items-center font-mono text-seksi text-mu"
				aria-hidden="true"
			>
				<span></span>
				<div class="grid text-center" style="grid-template-columns: repeat({jumlah}, minmax(0, 1fr))">
					{#each Array(jumlah) as _, i (i)}
						<span class={hariAwal + i === hariIni ? 'font-semibold text-pri-ink' : ''}>{judulKolom(i)}</span>
					{/each}
				</div>
			</div>
			<p class="sr-only">
				Kalender mulai {tanggalPanjang(awalHari(hariAwal) + 43_200_000)}. Pakai Tab ke bar, lalu panah untuk
				pindah antar bar.
			</p>

			{#each grup as [rak, daftar] (rak)}
				<div
					class="flex h-7 items-end border-b border-ln pb-1 font-mono text-mikro tracking-caps text-mu uppercase"
				>
					{RAK_LABEL[rak] ?? rak}
				</div>
				{#each daftar as r (r.id)}
					<div class="grid h-11 grid-cols-[200px_1fr] items-center border-b border-ln-soft">
						<div class="flex min-w-0 items-center gap-2">
							<KodeUnit kode={r.kode} />
							<div class="flex min-w-0 flex-col">
								<span class="truncate text-label font-semibold">{r.nama}</span>
								<span class="flex items-center gap-1.5 font-mono text-mikro text-mu">
									{ribu(r.tarifHarian)}
									{#if r.jenis === 'unit'}
										<span
											role="img"
											aria-label="Balik modal {persen[r.id]} persen"
											class="relative inline-block h-1 w-7 overflow-hidden rounded-xs bg-ln"
										>
											<span
												class="absolute inset-y-0 left-0 rounded-xs bg-mu"
												style="width: {Math.min(100, persen[r.id])}%"
											></span>
										</span>
										{persen[r.id]}%
									{:else}
										<span class="inline-block h-1 w-7 rounded-xs bg-ln" aria-hidden="true"></span>paket
									{/if}
								</span>
							</div>
						</div>
						<div
							class="relative h-full bg-[linear-gradient(to_right,var(--ln-soft)_1px,transparent_1px)]"
							style="background-size: {100 / jumlah}% 100%"
						>
							{#each r.bar as b, j (j)}
								<button
									type="button"
									data-bar
									data-r={r.idx}
									data-dari={b.dari}
									aria-label={labelAria(b, r)}
									onmouseenter={(e) => tampilTip(e, labelAria(b, r))}
									onfocus={(e) => tampilTip(e, labelAria(b, r))}
									onmouseleave={() => (tip = null)}
									onblur={() => (tip = null)}
									onclick={() => buka(b)}
									use:tumbuh={!!b.tiket && baru.has(b.tiket.id)}
									class="group absolute top-3 bottom-3 flex min-w-7 items-center overflow-hidden rounded-xs px-1.5 text-seksi font-semibold whitespace-nowrap hover:brightness-110 {gayaBar[
										b.jenis
									]}"
									style="left: calc({(b.dari / jumlah) * 100}% + 1px); width: calc({((b.sampai - b.dari + 1) /
										jumlah) *
										100}% - 2px)"
								>
									<span class="truncate">{b.label}</span>
								</button>
							{/each}
						</div>
					</div>
				{/each}
			{/each}
		</div>
	</div>
	{#if tip}
		<div
			aria-hidden="true"
			class="pointer-events-none fixed z-40 max-w-[280px] -translate-x-1/2 -translate-y-full rounded-sm bg-tip-bg px-2 py-1 text-seksi font-semibold text-tip-tx"
			style="left: {tip.x}px; top: {tip.y - 6}px"
		>
			{tip.teks}
		</div>
	{/if}
</section>

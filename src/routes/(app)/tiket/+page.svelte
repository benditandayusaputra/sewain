<script lang="ts">
	import { hitungTagihan, statusTiket } from '$lib/domain/aturan';
	import type { StatusTiket } from '$lib/domain/types';
	import { jam, rupiah, tanggal } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { kodeBarang, namaBarang } from '$lib/tampil';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import Chip from '$lib/ui/Chip.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';

	const d = $derived(toko.data!);
	let filter = $state<'aktif' | StatusTiket | 'semua'>('aktif');
	let q = $state('');
	const FILTER: { k: typeof filter; label: string }[] = [
		{ k: 'aktif', label: 'Aktif' },
		{ k: 'telat', label: 'Belum kembali' },
		{ k: 'di-luar', label: 'Di luar' },
		{ k: 'dipesan', label: 'Dipesan' },
		{ k: 'selesai', label: 'Selesai' },
		{ k: 'batal', label: 'Batal' },
		{ k: 'semua', label: 'Semua' }
	];
	const semua = $derived(
		d.tiket
			.map((t) => ({ t, s: statusTiket(t, toko.sekarang, d.toko.toleransiMenit) }))
			.sort((a, b) => Date.parse(b.t.ambil) - Date.parse(a.t.ambil))
	);
	const jumlah = $derived.by(() => {
		const m: Record<string, number> = { semua: semua.length, aktif: 0 };
		for (const x of semua) {
			m[x.s] = (m[x.s] ?? 0) + 1;
			if (['dipesan', 'di-luar', 'telat'].includes(x.s)) m.aktif++;
		}
		return m;
	});
	const daftar = $derived(
		semua.filter(({ t, s }) => {
			const cocokStatus =
				filter === 'semua' ||
				(filter === 'aktif' ? ['dipesan', 'di-luar', 'telat'].includes(s) : s === filter);
			const teks =
				`${t.nomor} ${namaBarang(t, d)} ${kodeBarang(t, d)} ${toko.nama(t.pelangganId)}`.toLowerCase();
			return cocokStatus && (!q.trim() || teks.includes(q.trim().toLowerCase()));
		})
	);
	const TAMPIL = 60;
	const WARNA: Record<StatusTiket, string> = {
		telat: 'text-late-ink font-bold',
		'di-luar': 'text-tx font-semibold',
		dipesan: 'text-mu',
		selesai: 'text-ok',
		batal: 'text-mu line-through'
	};
	const TEKS: Record<StatusTiket, string> = {
		telat: 'belum kembali',
		'di-luar': 'di luar',
		dipesan: 'dipesan',
		selesai: 'selesai',
		batal: 'batal'
	};
</script>

<svelte:head><title>Tiket sewa · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaDesktop />
	<header class="flex items-center gap-2">
		<h1 class="m-0 flex-1 text-2xl font-extrabold tracking-[-0.02em] lg:text-[28px]">Tiket sewa</h1>
		<Button ukuran="sedang" href="/barang" class="lg:hidden">+ Tiket</Button>
	</header>
	<div class="flex flex-col gap-2.5">
		<label
			class="flex h-11 items-center gap-2 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 lg:max-w-[420px]"
		>
			<span class="sr-only">Cari nomor tiket, barang, atau penyewa</span>
			<input
				bind:value={q}
				type="search"
				placeholder="SW-1207, Sony, Dimas…"
				class="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
			/>
		</label>
		<div
			role="group"
			aria-label="Status tiket"
			class="-mr-5 flex [scrollbar-width:none] gap-1.5 overflow-x-auto pr-5"
		>
			{#each FILTER as f (f.k)}<Chip
					aktif={filter === f.k}
					jumlah={jumlah[f.k] ?? 0}
					onclick={() => (filter = f.k)}
				>
					{f.label}
				</Chip>{/each}
		</div>
	</div>
	<section aria-label="Daftar tiket" aria-live="polite">
		{#if !daftar.length}
			<EmptyState
				ikon="tiket"
				judul={d.tiket.length ? 'Tidak ada tiket yang cocok' : 'Belum ada tiket'}
				teks={d.tiket.length
					? 'Ganti filter atau kata kuncinya.'
					: 'Tiket dibuat dari katalog Barang saat ada penyewa.'}
			/>
		{:else}
			<ul class="m-0 flex list-none flex-col gap-2 p-0" use:stagger>
				{#each daftar.slice(0, TAMPIL) as { t, s } (t.id)}
					{@const tg = hitungTagihan(t.tagihan, t.pembayaran)}
					<li>
						<a
							href="/tiket/{t.nomor}"
							class="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 rounded-md border bg-sf px-3.5 py-2.5 text-tx no-underline hover:bg-slot {s ===
							'telat'
								? 'border-late-line'
								: 'border-ln'}"
						>
							<span class="font-mono text-xs text-mu">{t.nomor}</span>
							<span class="min-w-0 truncate text-sm font-semibold">
								{namaBarang(t, d)} · {toko.nama(t.pelangganId)}
							</span>
							<span class="text-right text-xs {WARNA[s]}">{TEKS[s]}</span>
							<span></span>
							<span class="text-xs text-mu">
								<span class="font-mono">{tanggal(t.ambil)} {jam(t.ambil)}</span> sampai
								<span class="font-mono">{tanggal(t.janjiBalik)}</span>
							</span>
							<span class="text-right font-mono text-xs">{rupiah(tg.total)}</span>
						</a>
					</li>
				{/each}
			</ul>
			{#if daftar.length > TAMPIL}<p class="m-0 mt-2 text-center text-xs text-mu">
					Menampilkan {TAMPIL} dari {daftar.length} tiket. Pakai kolom cari untuk mempersempit.
				</p>{/if}
		{/if}
	</section>
</div>

<script lang="ts" module>
	import type { Paket, Unit } from '$lib/domain/types';
	export interface EntriPamer {
		jenis: 'unit' | 'paket';
		x: Unit | Paket;
		/** alasan tidak bisa disewa di tanggal terpilih */
		alasan: string | null;
		merah?: boolean;
		terpilih: boolean;
	}
</script>

<script lang="ts">
	import { ribu } from '$lib/format';
	import { RAK_PENDEK } from '$lib/tampil';
	import { bendaUnit, isiPaket, isiUnit } from '$lib/tiga/jenis';
	import Button from '../Button.svelte';
	import Foto from '../Foto.svelte';
	import Ikon from '../Ikon.svelte';
	import Penampil3D from '../tiga/Penampil3D.svelte';

	// D09: katalog versi 3D. Satu penampil besar untuk barang yang dipilih, daftar barang di sampingnya.
	// "Bentuk" memperlihatkan barangnya saja; "Isi tas" menjajarkan semua komponen di meja (knolling)
	// supaya petugas tahu persis apa yang harus kembali.
	let {
		entri,
		units,
		onpilih
	}: { entri: EntriPamer[]; units: Unit[]; onpilih: (e: EntriPamer) => void } = $props();

	let idLihat = $state<string | null>(null);
	let mode = $state<'satu' | 'isi'>('satu');
	let sorot = $state<number | null>(null);
	const lihat = $derived(entri.find((e) => e.x.id === idLihat) ?? entri[0]);

	const benda = $derived.by(() => {
		if (!lihat) return [];
		if (lihat.jenis === 'paket') {
			const p = lihat.x as Paket;
			const anggota = units.filter((u) => p.unitIds.includes(u.id));
			return mode === 'isi'
				? [...anggota.flatMap(isiUnit), ...isiPaket(p, [])]
				: isiPaket(p, anggota);
		}
		const u = lihat.x as Unit;
		return mode === 'isi' ? isiUnit(u) : [bendaUnit(u)];
	});

	function pilihLihat(id: string) {
		idLihat = id;
		sorot = null;
	}
</script>

{#if lihat}
	<div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
		<section aria-labelledby="judul-pamer" class="flex flex-col gap-3">
			<Penampil3D
				{benda}
				{mode}
				kode={lihat.x.kode}
				sorot={mode === 'isi' ? sorot : null}
				foto={lihat.x.foto[0]}
				label="Model 3D {lihat.x.nama}{mode === 'isi' ? ', semua komponen dijajarkan di meja' : ''}"
				class="h-[340px] md:h-[440px] lg:h-[min(60vh,560px)]"
			/>
			<div class="flex flex-wrap items-start gap-x-4 gap-y-3">
				<div class="min-w-0 flex-1">
					<h2 id="judul-pamer" class="m-0 text-h2">{lihat.x.nama}</h2>
					<p class="m-0 mt-1 flex flex-wrap items-center gap-x-2 text-kecil text-mu">
						<span class="font-mono text-tx">{lihat.x.kode}</span>
						<span aria-hidden="true">·</span>
						<span>{lihat.jenis === 'paket' ? 'Paket' : RAK_PENDEK[(lihat.x as Unit).rak]}</span>
						<span aria-hidden="true">·</span>
						<span><span class="font-mono text-tx">{ribu(lihat.x.tarifHarian)}</span> per hari</span>
					</p>
					{#if lihat.alasan}
						<p class="m-0 mt-1 text-ket {lihat.merah ? 'font-semibold text-late-ink' : 'text-mu'}">{lihat.alasan}</p>
					{/if}
				</div>
				<div role="radiogroup" aria-label="Tampilan model" class="flex rounded-md bg-slot p-1 kaca:rounded-full">
					{#each [{ id: 'satu', label: 'Bentuk', ikon: 'kubus' }, { id: 'isi', label: 'Isi tas', ikon: 'kisi' }] as const as o (o.id)}
						<button
							type="button"
							role="radio"
							aria-checked={mode === o.id}
							onclick={() => ((mode = o.id), (sorot = null))}
							class="flex h-9 items-center gap-1.5 rounded-sm px-3 text-label font-semibold kaca:rounded-full {mode ===
							o.id
								? 'bg-sf text-tx shadow-[0_1px_2px_rgb(0_0_0/0.12)]'
								: 'text-mu hover:text-tx'}"
						>
							<Ikon nama={o.ikon} ukuran={16} />{o.label}
						</button>
					{/each}
				</div>
			</div>

			{#if mode === 'isi' && benda.length > 1}
				<div>
					<h3 class="label-seksi m-0 mb-2 font-normal">Isi {benda.length} barang · ketuk untuk mengangkat</h3>
					<ul class="m-0 flex list-none flex-wrap gap-1.5 p-0">
						{#each benda as b, i (i)}
							<li>
								<button
									type="button"
									aria-pressed={sorot === i}
									onclick={() => (sorot = sorot === i ? null : i)}
									class="flex h-9 items-center rounded-tag border px-3 text-label font-semibold {sorot === i
										? 'border-chip-on bg-chip-on text-chip-on-tx'
										: 'border-ln-2 text-tx hover:bg-slot'}"
								>
									{b.label}
								</button>
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			<div class="flex flex-wrap gap-2">
				<Button
					ukuran="sedang"
					varian={lihat.terpilih ? 'sekunder' : 'utama'}
					disabled={!!lihat.alasan && !lihat.terpilih}
					aria-pressed={lihat.terpilih}
					onclick={() => onpilih(lihat)}
				>
					<Ikon nama={lihat.terpilih ? 'centang' : 'tambah'} ukuran={16} tebal={2.2} />
					{lihat.terpilih ? 'Sudah dipilih untuk tiket' : 'Pilih untuk tiket'}
				</Button>
			</div>
		</section>

		<section aria-label="Daftar barang" class="flex flex-col gap-2">
			<h2 class="label-seksi m-0 font-normal">Rak · {entri.length} barang</h2>
			<ul class="m-0 flex list-none flex-col gap-1.5 p-0">
				{#each entri as e (e.x.id)}
					{@const aktif = e.x.id === lihat.x.id}
					<li>
						<button
							type="button"
							aria-current={aktif ? 'true' : undefined}
							onclick={() => pilihLihat(e.x.id)}
							class="relative flex w-full items-center gap-3 rounded-md border p-2 text-left {aktif
								? 'border-pri bg-sf'
								: 'border-ln bg-sf hover:border-ln-2'}"
						>
							<Foto
								src={e.x.foto[0]}
								alt=""
								redup={!!e.alasan}
								class="size-12 shrink-0 rounded-sm"
								sizes="48px"
							/>
							<span class="flex min-w-0 flex-1 flex-col">
								<span class="truncate text-kecil font-semibold">{e.x.nama}</span>
								<span class="flex items-center gap-1.5 text-ket text-mu">
									<span class="font-mono">{e.x.kode}</span>
									{#if e.alasan}<span class="truncate {e.merah ? 'text-late-ink' : ''}">· {e.alasan}</span
										>{:else}<span>· <span class="font-mono">{ribu(e.x.tarifHarian)}</span>/hr</span>{/if}
								</span>
							</span>
							{#if e.terpilih}
								<span class="text-pri" aria-label="dipilih untuk tiket"><Ikon nama="centang" ukuran={18} tebal={2.4} /></span>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		</section>
	</div>
{/if}

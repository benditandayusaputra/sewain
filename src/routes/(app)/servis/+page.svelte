<script lang="ts">
	import { cekUnit } from '$lib/domain/aturan';
	import { hariKe, iso, pada } from '$lib/domain/waktu';
	import { cekRupiah, keAngka, wajib, type Galat } from '$lib/form';
	import { rupiah, tanggal } from '$lib/format';
	import { stagger } from '$lib/motion';
	import { teksAlasan } from '$lib/tampil';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '$lib/ui/Button.svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Field from '$lib/ui/Field.svelte';
	import KodeUnit from '$lib/ui/KodeUnit.svelte';
	import KepalaDesktop from '$lib/ui/shell/KepalaDesktop.svelte';
	import Sheet from '$lib/ui/Sheet.svelte';

	const d = $derived(toko.data!);
	const daftar = $derived([...d.servis].sort((a, b) => Date.parse(b.mulai) - Date.parse(a.mulai)));
	const aktif = (s: (typeof daftar)[number]) => !s.selesai || Date.parse(s.selesai) > toko.sekarang;

	let buka = $state(false);
	let unitId = $state('');
	let mulai = $state('');
	let selesai = $state('');
	let catatan = $state('');
	let biaya = $state('');
	let galat = $state<Galat>({});
	const tgl = (h: number) => new Date(pada(h, '12.00')).toISOString().slice(0, 10);

	function bukaForm() {
		const h = hariKe(toko.sekarang);
		unitId = d.units[0]?.id ?? '';
		mulai = tgl(h);
		selesai = tgl(h + 1);
		catatan = '';
		biaya = '';
		galat = {};
		buka = true;
	}
	function simpan(e: SubmitEvent) {
		e.preventDefault();
		const a = mulai ? Date.parse(`${mulai}T09:00:00+07:00`) : NaN;
		const b = selesai ? Date.parse(`${selesai}T09:00:00+07:00`) : NaN;
		const unit = d.units.find((u) => u.id === unitId);
		const bentrok =
			unit && !Number.isNaN(a) && !Number.isNaN(b)
				? cekUnit(unit, { mulai: a, selesai: b }, toko.konteks)
				: null;
		galat = {
			unitId: unit ? null : 'Pilih unit yang diservis.',
			mulai: Number.isNaN(a) ? 'Isi tanggal mulai servis.' : null,
			selesai: Number.isNaN(b) || b <= a ? 'Tanggal selesai harus setelah tanggal mulai.' : null,
			catatan: wajib(catatan, 'Tulis pekerjaannya, misalnya "bersihkan sensor".'),
			biaya: biaya ? cekRupiah(biaya, 'Biaya', { min: 0 }) : null,
			bentrok: bentrok
				? `${unit?.nama} tidak bisa diservis di tanggal itu (${teksAlasan(bentrok, d, a).teks.toLowerCase()}). Geser tanggalnya.`
				: null
		};
		if (Object.values(galat).some(Boolean)) return;
		const ok = toko.ubah((x) =>
			x.servis.push({
				id: `s-${Date.now().toString(36)}`,
				unitId,
				mulai: iso(a),
				selesai: iso(b),
				catatan: catatan.trim(),
				...(biaya ? { biaya: keAngka(biaya) } : {})
			})
		);
		if (ok) {
			buka = false;
			toast.tampil(`Servis ${unit?.kode} dijadwalkan. Unit keluar dari rak di tanggal itu.`, 'ok');
		}
	}
	function selesaikan(id: string) {
		if (toko.ubah((x) => (x.servis.find((s) => s.id === id)!.selesai = iso(toko.sekarang))))
			toast.tampil('Servis selesai, unit kembali ke rak.', 'ok');
	}
</script>

<svelte:head><title>Servis &amp; perawatan · Sewain</title></svelte:head>

<div class="halaman">
	<KepalaDesktop />
	<header class="flex items-center gap-2">
		<h1 class="m-0 flex-1 text-2xl font-extrabold tracking-[-0.02em] lg:text-[28px]">
			Servis &amp; perawatan
		</h1>
		<Button ukuran="sedang" onclick={bukaForm} disabled={!d.units.length}>+ Jadwalkan</Button>
	</header>
	<p class="m-0 -mt-2 text-[13px] text-mu">
		Unit yang sedang diservis keluar dari rak sementara dan tidak bisa disewa di tanggal itu.
	</p>
	{#if !daftar.length}
		<EmptyState
			ikon="servis"
			judul="Belum ada jadwal servis"
			teks="Catat pembersihan sensor, kalibrasi, atau perbaikan supaya unit tidak terpesan saat diservis."
		/>
	{:else}
		<ul class="m-0 grid list-none gap-2 p-0 md:grid-cols-2" use:stagger>
			{#each daftar as s (s.id)}
				{@const u = d.units.find((x) => x.id === s.unitId)}
				<li
					class="flex flex-col gap-1.5 rounded-md border bg-sf px-3.5 py-3 {aktif(s)
						? 'border-ln'
						: 'border-ln opacity-70'}"
				>
					<span class="flex items-center gap-2">
						{#if u}<KodeUnit kode={u.kode} />{/if}<span class="text-sm font-bold">
							{u?.nama ?? 'Unit dihapus'}
						</span>
					</span>
					<span class="text-sm">{s.catatan}</span>
					<span class="text-xs text-mu">
						<span class="font-mono">{tanggal(s.mulai)}</span> sampai
						<span class="font-mono">{s.selesai ? tanggal(s.selesai) : 'belum ditentukan'}</span>{s.biaya
							? ` · ${rupiah(s.biaya)}`
							: ''}
					</span>
					{#if aktif(s) && Date.parse(s.mulai) <= toko.sekarang}
						<Button varian="sekunder" ukuran="kecil" class="self-start" onclick={() => selesaikan(s.id)}>
							Tandai selesai
						</Button>
					{:else if aktif(s)}
						<span class="text-xs font-semibold text-pri-ink">Terjadwal</span>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<Sheet bind:buka judul="Jadwalkan servis">
	<form id="form-servis" novalidate onsubmit={simpan} class="flex flex-col gap-3">
		<label class="flex flex-col gap-1.5 text-[13px] font-semibold" data-field="unitId">
			Unit
			<select
				bind:value={unitId}
				class="h-12 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 text-sm font-medium"
			>
				{#each d.units as u (u.id)}<option value={u.id}>{u.kode} · {u.nama}</option>{/each}
			</select>
			{#if galat.unitId}<span class="text-xs text-err-ink">{galat.unitId}</span>{/if}
		</label>
		<div class="grid grid-cols-2 gap-3">
			<Field id="mulai" label="Mulai" type="date" bind:value={mulai} error={galat.mulai} />
			<Field id="selesai" label="Selesai" type="date" bind:value={selesai} error={galat.selesai} />
		</div>
		<Field
			id="catatanServis"
			label="Pekerjaan"
			bind:value={catatan}
			error={galat.catatan}
			placeholder="Bersihkan sensor"
		/>
		<Field
			id="biaya"
			label="Biaya (boleh kosong)"
			mono
			inputmode="numeric"
			bind:value={biaya}
			error={galat.biaya}
		/>
		{#if galat.bentrok}<p
				role="alert"
				class="m-0 rounded-md bg-late-soft p-3 text-[13px] font-semibold text-late-ink"
			>
				{galat.bentrok}
			</p>{/if}
	</form>
	{#snippet aksi()}
		<Button varian="sekunder" ukuran="sedang" onclick={() => (buka = false)}>Batal</Button>
		<Button ukuran="sedang" type="submit" form="form-servis">Simpan jadwal</Button>
	{/snippet}
</Sheet>

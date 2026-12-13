<script lang="ts">
	import { goto } from '$app/navigation';
	import { untrack } from 'svelte';
	import { kodeUnitBerikut, statusTiket, unitIdsTiket } from '$lib/domain/aturan';
	import type { Komponen, Paket, Unit } from '$lib/domain/types';
	import { kompresFoto } from '$lib/foto';
	import { cekRupiah, keAngka, wajib, type Galat } from '$lib/form';
	import { toast } from '$lib/stores/toast.svelte';
	import { toko } from '$lib/stores/toko.svelte';
	import Button from '../Button.svelte';
	import Centang from '../Centang.svelte';
	import Field from '../Field.svelte';
	import { fokusGalatPertama } from '../fokusGalat';
	import Foto from '../Foto.svelte';
	import Ikon from '../Ikon.svelte';
	import PilihanRadio from '../PilihanRadio.svelte';
	import RingkasanGalat from '../RingkasanGalat.svelte';
	import SkeletonFoto from '../skeleton/SkeletonFoto.svelte';

	// Form tambah atau ubah unit dan paket (F09).
	let { unit, paket, jenis }: { unit?: Unit; paket?: Paket; jenis: 'unit' | 'paket' } = $props();
	const d = toko.data!;
	// Nilai awal sengaja dibekukan: form mengedit salinan, bukan data hidup.
	const { unit: u0, paket: p0, jenis: j0 } = untrack(() => ({ unit, paket, jenis }));
	const awal = $state.snapshot(u0 ?? p0);
	const AWALAN: Record<string, string> = { kamera: 'CAM', lensa: 'LNS', 'audio-gimbal': 'AUD' };

	let nama = $state(awal?.nama ?? '');
	let namaPendek = $state(u0?.namaPendek ?? '');
	let rak = $state<string>(u0?.rak ?? 'kamera');
	let kode = $state(
		awal?.kode ?? (j0 === 'paket' ? kodeUnitBerikut(d.paket, 'PKT') : kodeUnitBerikut(d.units, 'CAM'))
	);
	let tarif = $state(awal ? String(awal.tarifHarian) : '');
	let hargaBeli = $state(u0 ? String(u0.hargaBeli) : '');
	let tanggalBeli = $state(u0?.tanggalBeli ?? new Date().toISOString().slice(0, 10));
	let status = $state<Unit['status']>(u0?.status ?? 'aktif');
	let komponen = $state<(Omit<Komponen, 'jumlah' | 'hargaGanti'> & { jumlah: string; hargaGanti: string })[]>(
		(
			u0?.komponen ??
			p0?.komponen ??
			(j0 === 'unit' ? [{ id: '', nama: 'Bodi', jumlah: 1, hargaGanti: 0 }] : [])
		).map((k) => ({
			...k,
			id: k.id || `k-${Math.random().toString(36).slice(2, 8)}`,
			jumlah: String(k.jumlah),
			hargaGanti: String(k.hargaGanti)
		}))
	);
	let anggota = $state<string[]>(p0?.unitIds ?? []);
	let foto = $state<string[]>(awal?.foto ?? []);
	let prosesFoto = $state(false);
	let galat = $state<Galat>({});
	let ringkasan = $state<Galat | null>(null);

	// Kode otomatis mengikuti rak untuk unit baru.
	$effect(() => {
		if (j0 === 'unit' && !u0 && AWALAN[rak]) kode = kodeUnitBerikut(d.units, AWALAN[rak]);
	});

	const unitAktif = u0
		? d.tiket.some(
				(t) =>
					unitIdsTiket(t, d.paket).includes(u0.id) &&
					['dipesan', 'di-luar', 'telat'].includes(statusTiket(t, toko.sekarang, d.toko.toleransiMenit))
			)
		: false;

	const LABEL: Record<string, string> = {
		nama: 'Nama',
		kode: 'Kode',
		tarif: 'Tarif per hari',
		hargaBeli: 'Harga beli',
		komponen: 'Komponen',
		anggota: 'Isi paket',
		status: 'Status'
	};
	function validasi(): Galat {
		const kodeLain = [...d.units.map((u) => u.kode), ...d.paket.map((p) => p.kode)].filter(
			(k) => k !== awal?.kode
		);
		return {
			nama: wajib(
				nama,
				j0 === 'unit' ? 'Isi nama unit, misalnya Sony A6400 #3.' : 'Isi nama paket, misalnya Paket Vlog.'
			),
			kode: !/^[A-Z]{2,4}-\d{2,3}$/.test(kode.trim())
				? 'Tulis kode seperti CAM-05: huruf kapital, tanda minus, lalu angka.'
				: kodeLain.includes(kode.trim())
					? 'Kode ini sudah dipakai barang lain. Ganti angkanya.'
					: null,
			tarif: cekRupiah(tarif, 'Tarif per hari', { min: 1000 }),
			hargaBeli: j0 === 'unit' ? cekRupiah(hargaBeli, 'Harga beli', { min: 0 }) : null,
			komponen:
				j0 === 'unit' && !komponen.length
					? 'Tambahkan minimal satu komponen, misalnya bodi kamera.'
					: komponen.some((k) => !k.nama.trim() || keAngka(k.jumlah) < 1)
						? 'Setiap komponen butuh nama dan jumlah minimal 1.'
						: null,
			anggota: j0 === 'paket' && anggota.length < 2 ? 'Pilih minimal 2 unit untuk isi paket.' : null,
			status:
				unitAktif && status === 'nonaktif'
					? 'Unit ini masih punya tiket aktif. Selesaikan atau batalkan tiketnya dulu.'
					: null
		};
	}

	async function tambahFoto(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const files = [...(input.files ?? [])].slice(0, 3 - foto.length);
		prosesFoto = true;
		try {
			for (const f of files) foto = [...foto, await kompresFoto(f, 800, 0.7)];
		} catch (x) {
			toast.tampil(x instanceof Error ? x.message : 'Foto gagal diproses.', 'galat');
		} finally {
			prosesFoto = false;
			input.value = '';
		}
	}

	function simpan(e: SubmitEvent) {
		e.preventDefault();
		galat = validasi();
		const urutan = ['nama', 'kode', 'tarif', 'hargaBeli', 'status', 'anggota', 'komponen'];
		if (Object.values(galat).some(Boolean)) {
			ringkasan = { ...galat };
			return fokusGalatPertama(galat, urutan);
		}
		const kompBersih: Komponen[] = komponen.map((k) => ({
			id: k.id,
			nama: k.nama.trim(),
			jumlah: keAngka(k.jumlah),
			hargaGanti: keAngka(k.hargaGanti),
			...(k.foto ? { foto: k.foto } : {})
		}));
		const id = awal?.id ?? `${j0 === 'unit' ? 'u' : 'p'}-${Date.now().toString(36)}`;
		const ok = toko.ubah((x) => {
			if (j0 === 'unit') {
				const baru: Unit = {
					id,
					kode: kode.trim(),
					nama: nama.trim(),
					...(namaPendek.trim() ? { namaPendek: namaPendek.trim() } : {}),
					rak,
					tarifHarian: keAngka(tarif),
					hargaBeli: keAngka(hargaBeli),
					tanggalBeli,
					komponen: kompBersih,
					foto,
					status
				};
				const i = x.units.findIndex((u) => u.id === id);
				if (i >= 0) x.units[i] = baru;
				else x.units.push(baru);
			} else {
				const baru: Paket = {
					id,
					kode: kode.trim(),
					nama: nama.trim(),
					unitIds: anggota,
					tarifHarian: keAngka(tarif),
					foto,
					...(kompBersih.length ? { komponen: kompBersih } : {})
				};
				const i = x.paket.findIndex((p) => p.id === id);
				if (i >= 0) x.paket[i] = baru;
				else x.paket.push(baru);
			}
		});
		if (!ok) return;
		toast.tampil(`${nama.trim()} (${kode.trim()}) tersimpan.`, 'ok');
		goto('/rak', { replaceState: true });
	}
</script>

{#if ringkasan}<RingkasanGalat galat={ringkasan} label={LABEL} />{/if}

<!-- Wadah lebar (Unit baru di desktop): data barang di kiri, komponen dan foto di kanan. -->
<form novalidate onsubmit={simpan} class="@container">
	<div class="grid items-start gap-4 @4xl:grid-cols-2 @4xl:gap-8">
		<div class="flex flex-col gap-4">
			<div class="grid gap-3 md:grid-cols-[1fr_140px]">
				<Field
					id="nama"
					label={j0 === 'unit' ? 'Nama unit' : 'Nama paket'}
					bind:value={nama}
					error={galat.nama}
					placeholder={j0 === 'unit' ? 'Sony A6400 #3' : 'Paket Vlog'}
				/>
				<Field
					id="kode"
					label="Kode"
					mono
					bind:value={kode}
					error={galat.kode}
					oninput={() => (kode = kode.toUpperCase())}
				/>
			</div>
			{#if j0 === 'unit'}
				<Field
					id="namaPendek"
					label="Nama ringkas (boleh kosong)"
					bind:value={namaPendek}
					bantuan="Dipakai di baris jadwal, misalnya A6400 #3."
				/>
				<PilihanRadio
					nama="rak"
					legend="Rak"
					bind:value={rak}
					pilihan={[
						{ nilai: 'kamera', label: 'Kamera' },
						{ nilai: 'lensa', label: 'Lensa' },
						{ nilai: 'audio-gimbal', label: 'Audio & gimbal' }
					]}
				/>
			{/if}
			<div class="grid grid-cols-2 gap-3">
				<Field
					id="tarif"
					label="Tarif per hari (Rp)"
					mono
					inputmode="numeric"
					bind:value={tarif}
					error={galat.tarif}
					placeholder="85000"
				/>
				{#if j0 === 'unit'}<Field
						id="hargaBeli"
						label="Harga beli (Rp)"
						mono
						inputmode="numeric"
						bind:value={hargaBeli}
						error={galat.hargaBeli}
						placeholder="9800000"
					/>{/if}
			</div>
			{#if j0 === 'unit'}
				<div class="grid gap-3 @md:grid-cols-2">
					<Field id="tanggalBeli" label="Tanggal beli" type="date" bind:value={tanggalBeli} />
					<div data-field="status">
						<PilihanRadio
							nama="status"
							legend="Status"
							bind:value={status}
							error={galat.status}
							pilihan={[
								{ nilai: 'aktif', label: 'Aktif' },
								{ nilai: 'servis', label: 'Servis' },
								{ nilai: 'nonaktif', label: 'Nonaktif' }
							]}
						/>
					</div>
				</div>
			{:else}
				<fieldset class="m-0 flex flex-col gap-1.5 border-0 p-0" data-field="anggota">
					<legend class="pb-1.5 text-label font-semibold">Isi paket (unit)</legend>
					<div class="grid gap-1.5 md:grid-cols-2">
						{#each d.units.filter((u) => u.status !== 'nonaktif') as u (u.id)}
							<label
								class="flex min-h-11 items-center gap-2.5 rounded-md border border-ln bg-sf px-3 text-kecil"
							>
								<Centang
									checked={anggota.includes(u.id)}
									onchange={(e) =>
										(anggota = (e.currentTarget as HTMLInputElement).checked
											? [...anggota, u.id]
											: anggota.filter((x) => x !== u.id))}
								/>
								<span class="font-mono text-ket text-mu">{u.kode}</span>{u.nama}
							</label>
						{/each}
					</div>
					{#if galat.anggota}<span class="text-ket font-semibold text-err-ink">{galat.anggota}</span>{/if}
				</fieldset>
			{/if}
		</div>

		<div class="flex flex-col gap-4">
			<fieldset class="m-0 flex flex-col gap-2 border-0 p-0" data-field="komponen">
				<legend class="pb-1.5 text-label font-semibold">
					{j0 === 'unit' ? 'Komponen' : 'Isi tambahan (bukan unit)'}
				</legend>
				<p class="m-0 text-ket text-mu">
					Dicek saat serah terima dan saat kembali. Yang kurang langsung jadi tagihan sebesar harga ganti.
				</p>
				{#each komponen as k, i (k.id)}
					<div class="grid grid-cols-[minmax(0,1fr)_56px_96px_44px] items-end gap-2">
						<label class="flex flex-col gap-1 text-ket font-semibold">
							Nama<input
								bind:value={k.nama}
								class="h-11 w-full min-w-0 rounded-md border-[1.5px] border-ln-2 bg-sf px-2.5 text-kecil font-medium"
							/>
						</label>
						<label class="flex flex-col gap-1 text-ket font-semibold">
							Jumlah<input
								bind:value={k.jumlah}
								inputmode="numeric"
								class="h-11 w-full min-w-0 rounded-md border-[1.5px] border-ln-2 bg-sf px-2.5 font-mono text-kecil"
							/>
						</label>
						<label class="flex flex-col gap-1 text-ket font-semibold">
							Harga ganti<input
								bind:value={k.hargaGanti}
								inputmode="numeric"
								class="h-11 w-full min-w-0 rounded-md border-[1.5px] border-ln-2 bg-sf px-2.5 font-mono text-kecil"
							/>
						</label>
						<button
							type="button"
							aria-label="Hapus komponen {k.nama || i + 1}"
							onclick={() => (komponen = komponen.filter((x) => x.id !== k.id))}
							class="flex size-11 items-center justify-center rounded-md border border-ln text-mu hover:text-late-ink"
						>
							<Ikon nama="tutup" ukuran={16} />
						</button>
					</div>
				{/each}
				{#if galat.komponen}<span class="text-ket font-semibold text-err-ink">{galat.komponen}</span>{/if}
				<Button
					varian="sekunder"
					ukuran="sedang"
					class="self-start"
					onclick={() =>
						(komponen = [
							...komponen,
							{ id: `k-${Math.random().toString(36).slice(2, 8)}`, nama: '', jumlah: '1', hargaGanti: '0' }
						])}
				>
					<Ikon nama="tambah" ukuran={16} />Tambah komponen
				</Button>
			</fieldset>

			<fieldset class="m-0 flex flex-col gap-2 border-0 p-0">
				<legend class="pb-1.5 text-label font-semibold">Foto (maksimal 3)</legend>
				<div class="grid max-w-[480px] grid-cols-3 gap-2">
					{#each foto as f, i (i)}
						<div class="relative">
							<Foto src={f} alt="Foto {i + 1} {nama}" class="aspect-[4/5] rounded-sm" sizes="30vw" />
							<button
								type="button"
								aria-label="Hapus foto {i + 1}"
								onclick={() => (foto = foto.filter((_, j) => j !== i))}
								class="absolute top-1 right-1 flex size-9 items-center justify-center rounded-sm bg-sf/90 text-tx"
							>
								<Ikon nama="tutup" ukuran={14} />
							</button>
						</div>
					{/each}
					{#if prosesFoto}<div class="aspect-[4/5]">
							<SkeletonFoto teks="Memproses foto…" tinggi={140} />
						</div>{/if}
					{#if foto.length < 3 && !prosesFoto}
						<label
							class="flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border-[1.5px] border-dashed border-ln-2 text-ket font-semibold text-mu hover:bg-slot has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pri"
						>
							<Ikon nama="kamera" />Tambah foto
							<input type="file" accept="image/*" multiple class="sr-only" onchange={tambahFoto} />
						</label>
					{/if}
				</div>
			</fieldset>

			<div class="flex gap-2">
				<Button varian="sekunder" href="/rak">Batal</Button>
				<Button type="submit" class="flex-1">Simpan</Button>
			</div>
		</div>
	</div>
</form>

<script lang="ts">
	import { kompresFoto } from '$lib/foto';
	import Foto from '../Foto.svelte';
	import Ikon from '../Ikon.svelte';
	import SkeletonFoto from '../skeleton/SkeletonFoto.svelte';

	// Slot foto kondisi dengan sudut jendela bidik. Bisa ambil dari kamera HP atau pilih berkas;
	// saat dikompres ke WebP tampil skeleton "Memproses foto…".
	let {
		src = $bindable(null),
		label,
		keterangan,
		aksen = false,
		bisaUnggah = false,
		contoh = null,
		tinggi = 104,
		error = null,
		id
	}: {
		src?: string | null;
		label: string;
		keterangan: string;
		aksen?: boolean;
		bisaUnggah?: boolean;
		contoh?: string | null;
		tinggi?: number;
		error?: string | null;
		id: string;
	} = $props();

	let proses = $state(false);
	let galatLokal = $state<string | null>(null);
	let input = $state<HTMLInputElement>();

	async function pilih(e: Event) {
		const f = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!f) return;
		proses = true;
		galatLokal = null;
		try {
			src = await kompresFoto(f);
		} catch (x) {
			galatLokal = x instanceof Error ? x.message : 'Foto gagal diproses. Coba lagi.';
		} finally {
			proses = false;
			if (input) input.value = '';
		}
	}
	const sudut = [
		'top-2 left-2 border-t-2 border-l-2',
		'top-2 right-2 border-t-2 border-r-2',
		'bottom-2 left-2 border-b-2 border-l-2',
		'right-2 bottom-2 border-r-2 border-b-2'
	];
</script>

<figure class="m-0 flex flex-col gap-1.5" data-field={id}>
	<div class="relative overflow-hidden rounded-sm" style="height: {tinggi}px" aria-busy={proses}>
		{#if proses}
			<SkeletonFoto teks="Memproses foto…" {tinggi} />
		{:else if src}
			<Foto {src} alt={label} lazy={false} class="size-full" sizes="50vw" />
		{:else}
			<div class="flex size-full flex-col items-center justify-center gap-1 bg-slot text-seksi text-mu">
				<Ikon nama="kamera" />Belum ada foto
			</div>
		{/if}
		{#each sudut as s (s)}<span
				aria-hidden="true"
				class="absolute size-2.5 {s} {aksen ? 'border-pri' : 'border-book'}"
			></span>{/each}
		<span
			class="absolute top-2.5 left-3 rounded-[3px] bg-sf/80 px-1 font-mono text-mikro {aksen
				? 'text-pri-ink'
				: 'text-mu'}"
		>
			{keterangan}
		</span>
	</div>
	{#if bisaUnggah}
		<div class="flex flex-wrap gap-1.5">
			<label
				class="flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-ln px-2.5 text-ket font-semibold hover:bg-slot has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pri"
			>
				<Ikon nama="kamera" ukuran={15} />{src ? 'Ambil ulang' : 'Ambil foto'}
				<input
					bind:this={input}
					{id}
					type="file"
					accept="image/*"
					capture="environment"
					class="sr-only"
					onchange={pilih}
					aria-describedby={error || galatLokal ? `${id}-err` : undefined}
				/>
			</label>
			{#if contoh && src !== contoh}
				<button
					type="button"
					class="h-9 rounded-sm px-2 text-ket font-semibold text-link hover:underline"
					onclick={() => (src = contoh)}
				>
					Pakai foto contoh
				</button>
			{/if}
		</div>
	{/if}
	{#if error || galatLokal}<span id="{id}-err" class="text-ket font-semibold text-err-ink">
			{galatLokal ?? error}
		</span>{/if}
</figure>

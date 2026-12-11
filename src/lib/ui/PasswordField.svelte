<script lang="ts" module>
	/** Skor 0 sampai 3 dan saran, untuk meter kekuatan kata sandi. */
	export function kekuatanSandi(s: string): { skor: 0 | 1 | 2 | 3; teks: string } {
		if (!s) return { skor: 0, teks: 'Minimal 8 karakter, campur huruf dan angka.' };
		if (s.length < 8) return { skor: 1, teks: `Kurang ${8 - s.length} karakter lagi.` };
		const jenis = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(s)).length;
		if (jenis >= 3 && s.length >= 10) return { skor: 3, teks: 'Kuat.' };
		if (jenis >= 2) return { skor: 2, teks: 'Cukup kuat. Tambah simbol biar makin aman.' };
		return { skor: 1, teks: 'Lemah. Campur huruf dengan angka.' };
	}
</script>

<script lang="ts">
	import Field from './Field.svelte';
	import Ikon from './Ikon.svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Props = {
		id: string;
		label?: string;
		value?: string;
		error?: string | null;
		meter?: boolean;
		labelKanan?: Snippet;
		tinggi?: 46 | 48;
		el?: HTMLInputElement;
	} & Omit<HTMLInputAttributes, 'id' | 'value' | 'type' | 'class'>;

	let {
		id,
		label = 'Kata sandi',
		value = $bindable(''),
		error = null,
		meter = false,
		labelKanan,
		tinggi = 48,
		el = $bindable(),
		...rest
	}: Props = $props();
	let tampil = $state(false);
	const k = $derived(kekuatanSandi(value ?? ''));
</script>

<Field
	{id}
	{label}
	bind:value
	bind:el
	{error}
	{labelKanan}
	{tinggi}
	type={tampil ? 'text' : 'password'}
	{...rest}
>
	{#snippet akhiran()}
		<button
			type="button"
			class="absolute top-0.5 right-0.5 flex h-11 w-11 items-center justify-center rounded-md text-mu"
			aria-label={tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
			aria-pressed={tampil}
			aria-controls={id}
			onclick={() => (tampil = !tampil)}
		>
			<Ikon nama={tampil ? 'mataTutup' : 'mata'} />
		</button>
	{/snippet}
	{#snippet bawah()}
		{#if meter}
			<span class="flex items-center gap-2 text-ket text-mu" aria-live="polite">
				<span aria-hidden="true" class="flex gap-[3px]">
					{#each [1, 2, 3] as i (i)}
						<span
							class="h-1 w-[22px] rounded-[2px] {k.skor >= i
								? k.skor === 1
									? 'bg-late'
									: 'bg-ok'
								: 'bg-ln'}"
						></span>
					{/each}
				</span>
				{k.teks}
			</span>
		{/if}
	{/snippet}
</Field>

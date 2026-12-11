<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Varian = 'utama' | 'sekunder' | 'teks' | 'bahaya';
	type Ukuran = 'besar' | 'sedang' | 'kecil';
	type Props = {
		varian?: Varian;
		ukuran?: Ukuran;
		penuh?: boolean;
		href?: string;
		children: Snippet;
		class?: string;
	} & Omit<HTMLButtonAttributes, 'class'> &
		Omit<HTMLAnchorAttributes, 'class'>;

	let {
		varian = 'utama',
		ukuran = 'besar',
		penuh = false,
		href,
		children,
		class: kelas = '',
		type = 'button',
		...rest
	}: Props = $props();

	const gaya: Record<Varian, string> = {
		utama: 'tombol-utama bg-pri-btn text-on-pri font-bold border-0 hover:brightness-95',
		sekunder:
			'tombol-sekunder relative border border-ln-2 bg-transparent text-tx font-semibold hover:bg-slot',
		teks: 'bg-transparent text-link font-semibold hover:underline focus-visible:underline px-1!',
		bahaya: 'border border-late-line bg-transparent text-late-ink font-semibold hover:bg-late-soft'
	};
	const tinggi: Record<Ukuran, string> = {
		besar: 'h-[52px] px-5 rounded-btn text-sedang',
		sedang: 'h-10 px-3.5 rounded-sm kaca:rounded-btn text-label',
		kecil: 'h-9 px-2.5 rounded-sm kaca:rounded-btn text-ket'
	};
	const kelasAkhir = $derived(
		`inline-flex items-center justify-center gap-1.5 no-underline disabled:opacity-50 aria-disabled:opacity-50 ${gaya[varian]} ${tinggi[ukuran]} ${penuh ? 'w-full' : ''} ${kelas}`
	);
</script>

{#if href}
	<a {href} class={kelasAkhir} {...rest as HTMLAnchorAttributes}>{@render children()}</a>
{:else}
	<button {type} class={kelasAkhir} {...rest as HTMLButtonAttributes}>{@render children()}</button>
{/if}

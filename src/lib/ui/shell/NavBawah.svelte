<script lang="ts">
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { mainkanFlip, rekamFlip } from '$lib/motion';
	import { NAV_BAWAH, aktifDi } from '$lib/nav';
	import Ikon from '../Ikon.svelte';

	// A4: label aktif bergeser ke menu baru (Flip), lalu berayun kecil.
	const PILIH = '[data-flip-id="nav-tag"]';
	// Layar tugas (Terima, Serahkan, Buat tiket) tanpa navigasi bawah, seperti export desain 05.
	const fokus = $derived(/^\/(terima|serahkan)\/|^\/tiket\/baru/.test(page.url.pathname));
	let rekaman: unknown = null;
	beforeNavigate(() => (rekaman = rekamFlip(PILIH)));
	afterNavigate(() => {
		mainkanFlip(rekaman, PILIH);
		rekaman = null;
	});
</script>

{#if !fokus}
	<nav aria-label="Navigasi utama" class="fixed inset-x-0 bottom-0 z-30 h-[74px] bg-sf lg:hidden">
		<span
			aria-hidden="true"
			class="absolute inset-x-0 -top-1.5 h-3 bg-[radial-gradient(circle,var(--bg)_4.5px,transparent_5px)] bg-size-[16px_12px] bg-repeat-x"
		></span>
		<span aria-hidden="true" class="absolute inset-x-0 top-3 border-t-[1.5px] border-dashed border-perf"
		></span>
		<ul
			class="absolute inset-0 m-0 mx-auto grid max-w-[720px] list-none grid-cols-4 items-end p-0 pb-2.5 text-[11px] font-semibold"
		>
			{#each NAV_BAWAH as item, i (item.href)}
				{@const aktif = aktifDi(item, page.url.pathname)}
				<li class="flex justify-center">
					<a
						href={item.href}
						aria-current={aktif ? 'page' : undefined}
						class="relative flex flex-col items-center justify-end gap-[3px] no-underline {aktif
							? 'h-[72px] w-[74px] pb-2 font-bold text-tx'
							: 'min-w-16 py-1.5 text-mu'}"
					>
						{#if aktif}
							<span
								data-flip-id="nav-tag"
								aria-hidden="true"
								class="absolute inset-0 -translate-y-1 bg-nav-tag [clip-path:polygon(50%_0,100%_16px,100%_100%,0_100%,0_16px)] {i %
								2
									? 'rotate-2'
									: '-rotate-3'}"
							>
								<span
									class="absolute top-3 left-[33px] size-2 rounded-full bg-sf shadow-[inset_0_0_0_2px_var(--pri)]"
								></span>
							</span>
						{/if}
						<span class="relative flex flex-col items-center gap-[3px] {aktif ? '-translate-y-1' : ''}">
							<span class={aktif ? 'text-pri' : ''}>
								<Ikon nama={item.ikon} ukuran={22} tebal={aktif ? 2 : 1.8} />
							</span>
							{item.label}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

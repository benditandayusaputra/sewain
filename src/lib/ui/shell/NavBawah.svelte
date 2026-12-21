<script lang="ts">
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { mainkanFlip, rekamFlip } from '$lib/motion';
	import { NAV_BAWAH, aktifDi, type ItemNav } from '$lib/nav';
	import Ikon from '../Ikon.svelte';

	// A4: label aktif bergeser ke menu baru (Flip), lalu berayun kecil. Dipakai toko (4 menu) dan penyewa (3 menu).
	let {
		menu = NAV_BAWAH,
		lencana = {}
	}: {
		menu?: ItemNav[];
		/** angka kecil per href, misalnya kabar belum dibaca */ lencana?: Record<string, number>;
	} = $props();
	const PILIH = '[data-flip-id="nav-tag"]';
	// Layar tugas (Terima, Serahkan, Buat tiket) tanpa navigasi bawah, seperti export desain 05.
	const fokus = $derived(/^\/(terima|serahkan)\/|^\/tiket\/baru|\/booking$/.test(page.url.pathname));
	let rekaman: unknown = null;
	beforeNavigate(() => (rekaman = rekamFlip(PILIH)));
	afterNavigate(() => {
		mainkanFlip(rekaman, PILIH);
		rekaman = null;
	});
</script>

{#if !fokus}
	<nav
		aria-label="Navigasi utama"
		class="material-pop kilau fixed inset-x-0 bottom-0 z-30 h-[74px] lg:hidden kaca:inset-x-3 kaca:bottom-[max(10px,env(safe-area-inset-bottom))] kaca:h-16 kaca:rounded-full"
	>
		<span
			aria-hidden="true"
			class="absolute inset-x-0 -top-1.5 h-3 bg-[radial-gradient(circle,var(--bg)_4.5px,transparent_5px)] bg-size-[16px_12px] bg-repeat-x kaca:hidden"
		></span>
		<span
			aria-hidden="true"
			class="absolute inset-x-0 top-3 border-t-[1.5px] border-dashed border-perf kaca:hidden"
		></span>
		<ul
			class="absolute inset-0 m-0 mx-auto grid max-w-[720px] list-none items-end p-0 pb-2.5 text-seksi font-semibold kaca:items-center kaca:px-1.5 kaca:pb-0"
			style="grid-template-columns: repeat({menu.length}, minmax(0, 1fr))"
		>
			{#each menu as item, i (item.href)}
				{@const aktif = aktifDi(item, page.url.pathname)}
				<li class="flex justify-center">
					<a
						href={item.href}
						aria-current={aktif ? 'page' : undefined}
						class="relative flex flex-col items-center justify-end gap-[3px] no-underline {aktif
							? 'h-[72px] w-[74px] pb-2 font-bold text-tx kaca:h-[52px] kaca:w-full kaca:justify-center kaca:pb-0'
							: 'min-w-16 py-1.5 text-mu'}"
					>
						{#if aktif}
							<span
								data-flip-id="nav-tag"
								aria-hidden="true"
								class="absolute inset-0 -translate-y-1 bg-nav-tag [clip-path:polygon(50%_0,100%_16px,100%_100%,0_100%,0_16px)] kaca:translate-y-0 kaca:rotate-0! kaca:rounded-full kaca:shadow-[var(--kaca-tepi)] kaca:[clip-path:none] {i %
								2
									? 'rotate-2'
									: '-rotate-3'}"
							>
								<span
									class="absolute top-3 left-[33px] size-2 rounded-full bg-sf shadow-[inset_0_0_0_2px_var(--pri)] kaca:hidden"
								></span>
							</span>
						{/if}
						<span
							class="relative flex flex-col items-center gap-[3px] {aktif
								? '-translate-y-1 kaca:translate-y-0'
								: ''}"
						>
							<span class="relative {aktif ? 'text-pri' : ''}">
								<Ikon nama={item.ikon} ukuran={22} tebal={aktif ? 2 : 1.8} />
								{#if lencana[item.href]}<span
										class="absolute -top-1 -right-2 min-w-4 rounded-full bg-chip-on px-1 text-center font-mono text-mikro leading-4 text-chip-on-tx"
									>
										{lencana[item.href]}<span class="sr-only"> baru</span>
									</span>{/if}
							</span>
							{item.label}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

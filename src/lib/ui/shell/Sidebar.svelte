<script lang="ts">
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { permintaanMenunggu } from '$lib/domain/pengingat';
	import { mainkanFlip, rekamFlip } from '$lib/motion';
	import { RAK_LABEL } from '$lib/nav';
	import { toko } from '$lib/stores/toko.svelte';
	import Ikon, { type NamaIkon } from '../Ikon.svelte';
	import Logo from '../Logo.svelte';
	import PilihGaya from '../PilihGaya.svelte';
	import PilihTema from '../PilihTema.svelte';
	import Stempel from '../Stempel.svelte';
	import MenuAkun from './MenuAkun.svelte';

	let { ciut = $bindable(false) }: { ciut?: boolean } = $props();

	interface Item {
		href: string;
		label: string;
		ikon: NamaIkon;
		juga?: string[];
		jumlah?: number;
		/** dibacakan bersama jumlah, misalnya "booking menunggu" */
		satuan?: string;
	}
	const servisAktif = $derived(
		(toko.data?.servis ?? []).filter((s) => !s.selesai || Date.parse(s.selesai) > toko.sekarang).length
	);
	const bookingMenunggu = $derived(toko.data ? permintaanMenunggu(toko.permintaan, toko.sekarang).length : 0);
	const grup = $derived<{ judul: string; item: Item[] }[]>([
		{
			judul: 'Meja',
			item: [
				{
					href: '/hari-ini',
					label: 'Meja sewa',
					ikon: 'meja',
					juga: ['/terima', '/serahkan', '/permintaan'],
					jumlah: bookingMenunggu,
					satuan: 'booking menunggu'
				},
				{ href: '/tiket', label: 'Tiket sewa', ikon: 'tiket' },
				{ href: '/kalender', label: 'Kalender', ikon: 'jadwal', juga: ['/jadwal'] }
			]
		},
		{
			judul: 'Rak',
			item: [
				{ href: '/rak', label: 'Barang & komponen', ikon: 'barang', juga: ['/barang'] },
				{ href: '/servis', label: 'Servis & perawatan', ikon: 'servis', jumlah: servisAktif }
			]
		},
		{
			judul: 'Uang & orang',
			item: [
				{ href: '/modal', label: 'Balik modal', ikon: 'modal' },
				{ href: '/denda', label: 'Denda & jaminan', ikon: 'denda' },
				{ href: '/pelanggan', label: 'Pelanggan', ikon: 'pelanggan' }
			]
		}
	]);
	const aktif = (it: Item) =>
		[it.href, ...(it.juga ?? [])].some(
			(p) => page.url.pathname === p || page.url.pathname.startsWith(`${p}/`)
		);

	let subBuka = $state(true);
	const jumlahRak = $derived.by(() => {
		const m: Record<string, number> = {};
		for (const u of toko.data?.units ?? []) m[u.rak] = (m[u.rak] ?? 0) + 1;
		m.paket = toko.data?.paket.length ?? 0;
		return m;
	});

	// A5: label putih bergeser sepanjang tali, lalu berayun.
	const PILIH = '[data-flip-id="side-tag"]';
	let rekaman: unknown = null;
	beforeNavigate(() => (rekaman = rekamFlip(PILIH)));
	afterNavigate(() => {
		mainkanFlip(rekaman, PILIH);
		rekaman = null;
	});

	$effect(() => {
		try {
			localStorage.setItem('sewain:sidebar-ciut', ciut ? '1' : '0');
		} catch {
			// abaikan
		}
	});
</script>

<aside
	class="material-panel kilau sticky top-0 hidden h-dvh shrink-0 [scrollbar-width:thin] flex-col gap-4 overflow-x-hidden overflow-y-auto pt-5 pb-[18px] lg:flex kaca:top-(--lekuk) kaca:m-(--lekuk) kaca:mr-0 kaca:h-[calc(100dvh-2*var(--lekuk))] kaca:rounded-panel kaca:pr-3.5! {ciut
		? 'w-[72px] px-2.5'
		: 'w-[268px] pr-[26px] pl-3.5'}"
>
	<span
		aria-hidden="true"
		class="pointer-events-none absolute inset-y-0 right-[9px] border-r-[1.5px] border-dashed border-perf-board kaca:hidden"
	></span>
	<span
		aria-hidden="true"
		class="pointer-events-none absolute inset-y-0 -right-[7px] w-3.5 bg-[radial-gradient(circle,var(--bg)_4.5px,transparent_5px)] bg-size-[14px_18px] bg-repeat-y kaca:hidden"
	></span>

	<div class="flex items-start justify-between {ciut ? 'flex-col items-center gap-3' : 'pl-1.5'}">
		<div class="flex flex-col gap-2">
			<a href="/hari-ini" class="text-tx no-underline" aria-label="Sewain, ke meja sewa">
				<Logo ukuran={32} teks={20} sembunyikanTeks={ciut} />
			</a>
			{#if !ciut && toko.data}
				<Stempel warna="tinta" putar={-4} ukuran={10} class="self-start border-2">
					Buka · {toko.data.toko.jamBuka}-{toko.data.toko.jamTutup}
				</Stempel>
			{/if}
		</div>
		<button
			type="button"
			aria-label={ciut ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
			aria-expanded={!ciut}
			onclick={() => (ciut = !ciut)}
			class="flex size-8 items-center justify-center rounded-sm text-mu hover:bg-sf"
		>
			<Ikon nama="sidebar" ukuran={18} />
		</button>
	</div>

	<nav aria-label="Navigasi utama" class="flex flex-1 flex-col gap-3">
		{#each grup as g (g.judul)}
			<div class="relative flex flex-col">
				{#if !ciut}<div class="pb-1.5 pl-2 font-mono text-mikro tracking-caps text-mu uppercase">
						{g.judul}
					</div>{/if}
				{#if !ciut}<span
						aria-hidden="true"
						class="absolute top-[22px] bottom-[18px] left-5 border-l-[1.5px] border-string kaca:hidden"
					></span>{/if}
				{#each g.item as it (it.href)}
					{@const a = aktif(it)}
					{#if ciut}
						<a
							href={it.href}
							aria-current={a ? 'page' : undefined}
							aria-label={it.label}
							title={it.label}
							class="flex size-11 items-center justify-center self-center rounded-md no-underline {a
								? 'bg-sf text-pri'
								: 'text-tx-2 hover:bg-sf'}"
						>
							<Ikon nama={it.ikon} ukuran={18} />
						</a>
					{:else if a}
						<a
							href={it.href}
							aria-current="page"
							class="relative flex h-[42px] items-center pl-9 text-tx no-underline kaca:pl-0"
						>
							<span
								aria-hidden="true"
								class="absolute top-[15px] left-[15px] size-3 rounded-full bg-pri kaca:hidden"
							></span>
							<span
								aria-hidden="true"
								class="absolute top-5 left-[26px] w-3 border-t-[1.5px] border-pri kaca:hidden"
							></span>
							<span
								data-flip-id="side-tag"
								class="relative flex h-9 flex-1 origin-left -rotate-[1.5deg] items-center gap-2 bg-sf pr-2 pl-6 text-kecil font-bold [clip-path:polygon(13px_0,100%_0,100%_100%,13px_100%,0_50%)] kaca:rotate-0 kaca:rounded-btn kaca:bg-nav-tag kaca:pl-3 kaca:[clip-path:none]"
							>
								<span
									aria-hidden="true"
									class="absolute top-3.5 left-[9px] size-2 rounded-full bg-board shadow-[inset_0_0_0_2px_var(--pri)] kaca:hidden"
								></span>
								<span class="text-pri"><Ikon nama={it.ikon} ukuran={18} tebal={1.9} /></span>
								<span class="flex-1 whitespace-nowrap">{it.label}</span>
								{#if it.jumlah}<span class="font-mono text-seksi text-pri-ink">
										{it.jumlah}<span class="sr-only"> {it.satuan ?? 'aktif'}</span>
									</span>{/if}
							</span>
						</a>
					{:else}
						<a
							href={it.href}
							class="relative flex h-[38px] items-center gap-2.5 pr-2 pl-[38px] text-kecil font-semibold text-tx-2 no-underline hover:text-tx kaca:rounded-btn kaca:pl-3 kaca:hover:bg-slot"
						>
							<span
								aria-hidden="true"
								class="absolute top-[13px] left-[15px] size-3 rounded-full border-2 border-string bg-board kaca:hidden"
							></span>
							<Ikon nama={it.ikon} ukuran={18} />
							<span class="flex-1 truncate">{it.label}</span>
							{#if it.jumlah}<span
									class="font-mono text-seksi text-pri-ink"
									aria-label="{it.jumlah} {it.satuan ?? 'aktif'}"
								>
									{it.jumlah}
								</span>{/if}
						</a>
					{/if}
					{#if it.href === '/rak' && !ciut}
						<button
							type="button"
							aria-expanded={subBuka}
							aria-controls="sub-barang"
							onclick={() => (subBuka = !subBuka)}
							class="-mt-1 ml-[38px] flex h-7 items-center gap-1 self-start rounded-sm px-1.5 text-ket font-semibold text-mu hover:text-tx kaca:ml-3"
						>
							Kategori rak <span class="transition-transform {subBuka ? '' : '-rotate-90'}">
								<Ikon nama="bawah" ukuran={14} tebal={2} />
							</span>
						</button>
						{#if subBuka}
							<ul
								id="sub-barang"
								class="m-0 ml-[46px] flex list-none flex-col border-l-[1.5px] border-dashed border-string p-0 pt-0.5 pb-1 kaca:ml-4 kaca:border-ln"
							>
								{#each Object.entries(RAK_LABEL) as [rak, label] (rak)}
									<li>
										<a
											href="/rak?rak={rak}"
											aria-current={page.url.pathname === '/rak' && page.url.searchParams.get('rak') === rak
												? 'page'
												: undefined}
											class="relative ml-3.5 flex h-[30px] items-center gap-2 rounded-sm px-2 text-label font-medium text-tx-2 no-underline hover:bg-sf aria-[current=page]:bg-sf aria-[current=page]:font-bold"
										>
											<span
												aria-hidden="true"
												class="absolute top-1/2 -left-3.5 w-2.5 border-t-[1.5px] border-dashed border-string"
											></span>
											<svg aria-hidden="true" width="10" height="13" viewBox="0 0 12 16" class="text-mu">
												<path
													d="M0 4 6 0l6 4v12H0z"
													fill="none"
													stroke="currentColor"
													stroke-width="1.4"
													stroke-linejoin="round"
												/><circle cx="6" cy="4.5" r="1.2" fill="currentColor" />
											</svg>
											<span class="flex-1">{label}</span>
											<span class="font-mono text-seksi text-mu">{jumlahRak[rak] ?? 0}</span>
										</a>
									</li>
								{/each}
							</ul>
						{/if}
					{/if}
				{/each}
			</div>
		{/each}
	</nav>

	{#if !ciut}
		<MenuAkun />
		<div
			class="ml-1.5 flex flex-col gap-2 border-t-[1.5px] border-dashed border-perf-board pt-3 kaca:border-solid kaca:border-ln"
		>
			<PilihTema />
			<PilihGaya />
		</div>
	{:else}
		<MenuAkun ringkas />
	{/if}
</aside>

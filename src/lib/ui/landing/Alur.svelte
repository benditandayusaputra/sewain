<script lang="ts">
	import Foto from '../Foto.svelte';
	import Ikon from '../Ikon.svelte';
	import Stempel from '../Stempel.svelte';

	// Halaman depan, bagian 02: alur menyewakan kamera dalam empat langkah (PRD bagian 6, langkah 3 sampai 6).
	// Tanpa GSAP setiap langkah tampil bertumpuk dengan layarnya. Di desktop dengan gerak, landing.ts
	// menambah kelas `pin`: bagian ini disematkan dan layar berganti mengikuti gulir (L4).
	const LANGKAH = [
		{
			judul: 'Pilih unit dan tanggal',
			isi: 'Penyewa minta X-T30 untuk 10 sampai 12 Des. Pilih tanggalnya, unit yang bentrok minggir sendiri lengkap dengan alasannya.',
			label:
				'Contoh layar Barang: Fujifilm X-T30 nomor 2 dan Rode Wireless GO terpilih untuk 10 sampai 12 Desember, total Rp 300.000. Paket Vlog tidak bisa karena Rode sudah dipilih terpisah.'
		},
		{
			judul: 'Buat tiket sewa',
			isi: 'Nama penyewa, nomor WA, jaminan, janji balik, dan DP. Nomor tiket urut sendiri, salah ketik nomor WA langsung ketahuan.',
			label:
				'Contoh layar Buat tiket SW-1218: penyewa Rara, jaminan KTM, janji balik Sabtu 12 Desember jam 17.00, DP Rp 100.000. Nomor WA yang kurang angkanya diberi pesan cara memperbaikinya.'
		},
		{
			judul: 'Serahkan dengan cek komponen',
			isi: 'Centang bodi, baterai, charger, sampai strap. Foto kondisi keluar ikut tersimpan di tiket, lalu barang resmi di luar.',
			label:
				'Contoh layar Serahkan: lima komponen X-T30 sudah dicentang, foto kondisi keluar tersimpan, tiket berstatus di luar.'
		},
		{
			judul: 'Terima kembali, lalu tagih',
			isi: 'Foto keluar dan kembali tampil berdampingan. Jam telat dan komponen kurang jadi baris tagihan sendiri. Cap LUNAS, jaminan kembali, nota dikirim lewat WhatsApp.',
			label:
				'Contoh layar Terima barang SW-1207 milik Dimas: baterai kembali 1 dari 2, telat 2 jam Rp 30.000, ganti baterai Rp 75.000, total Rp 105.000, tercap lunas.'
		}
	];

	const LAYAR = [
		{ ikon: 'barang', judul: 'Barang', kode: '10 sampai 12 Des' },
		{ ikon: 'tiket', judul: 'Buat tiket', kode: 'SW-1218' },
		{ ikon: 'kanan', judul: 'Serahkan', kode: 'SW-1218' },
		{ ikon: 'meja', judul: 'Terima barang', kode: 'SW-1207' }
	] as const;
	const KOMPONEN = ['Bodi kamera', 'Baterai NP-W126S', 'Charger baterai', 'SanDisk 64 GB', 'Strap'];
	const JUMLAH = ['1/1', '2/2', '1/1', '1/1', '1/1'];
</script>

<section id="alur" data-alur aria-labelledby="judul-alur" class="alur relative scroll-mt-16 bg-board">
	<div class="isi mx-auto max-w-[1200px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
		<div class="kepala max-w-[560px]">
			<p class="label-seksi m-0">02 · Cara menyewakan</p>
			<h2 id="judul-alur" class="m-0 mt-3 text-layar text-tx">
				Dari rak ke tangan penyewa, lalu pulang lengkap.
			</h2>
			<p class="pengantar m-0 mt-4 text-isi text-tx-2">
				Empat langkah yang sama setiap hari, di HP petugas maupun laptop pemilik.
			</p>
		</div>

		<!-- Tali langkah = garis tepi kiri daftar, jadi tidak ada elemen absolut yang mengubah acuan posisi layar. -->
		<ol class="rel m-0 mt-12 ml-[17px] flex list-none flex-col gap-14 border-l-2 p-0 lg:gap-20">
			{#each LANGKAH as l, i (l.judul)}
				<li data-langkah class="langkah grid gap-6 pl-10 lg:grid-cols-2 lg:items-center lg:gap-14">
					<div class="teks relative">
						<span
							aria-hidden="true"
							class="absolute top-0 -left-[59px] flex size-9 items-center justify-center rounded-full border-2 border-pri bg-board font-mono text-label font-semibold text-tx"
						>
							{i + 1}
						</span>
						<h3 class="m-0 font-display text-h2 text-tx">
							<span class="sr-only">Langkah {i + 1}: </span>{l.judul}
						</h3>
						<p class="m-0 mt-2 max-w-[440px] text-isi text-tx-2">{l.isi}</p>
					</div>

					<div data-layar class="layar w-full max-w-[460px]">
						<div
							role="img"
							aria-label={l.label}
							class="overflow-hidden rounded-xl border border-ln bg-bg shadow-[0_40px_80px_-40px_color-mix(in_oklab,var(--tx)_45%,transparent)]"
						>
							<div class="flex items-center justify-between gap-3 border-b border-ln bg-sf px-4 py-2.5">
								<span class="flex items-center gap-2 text-label font-semibold text-tx">
									<Ikon nama={LAYAR[i].ikon} ukuran={16} />
									{LAYAR[i].judul}
								</span>
								<span class="font-mono text-ket text-mu">{LAYAR[i].kode}</span>
							</div>

							{#if i === 0}
								<div class="flex flex-col gap-3 p-4">
									<div class="flex flex-wrap gap-2">
										<span class="rounded-tag bg-chip-on px-3 py-1.5 font-mono text-ket text-chip-on-tx">
											Kam 10 Des sampai Sab 12 Des
										</span>
										<span class="rounded-tag border border-ln-2 px-3 py-1.5 font-mono text-ket text-tx-2">
											2 hari
										</span>
									</div>
									<div class="grid grid-cols-2 gap-3">
										{#each [{ f: '/foto/unit/cam-04-1.webp', n: 'X-T30 #2', k: 'CAM-04', t: '90.000' }, { f: '/foto/unit/aud-01-1.webp', n: 'Rode Wireless GO', k: 'AUD-01', t: '60.000' }] as u (u.k)}
											<div data-baris class="relative overflow-hidden rounded-lg border-2 border-pri bg-sf">
												<Foto src={u.f} alt="" class="aspect-[4/3]" sizes="200px" />
												<span
													data-centang
													class="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-pri-btn text-on-pri"
												>
													<Ikon nama="centang" ukuran={14} />
												</span>
												<div class="px-2.5 py-2">
													<p class="m-0 truncate text-label font-semibold text-tx">{u.n}</p>
													<p class="m-0 font-mono text-ket text-mu">{u.k} · Rp {u.t}/hari</p>
												</div>
											</div>
										{/each}
									</div>
									<div data-baris class="rounded-lg border border-dashed border-ln-2 px-3 py-2.5">
										<p class="label-seksi m-0">Tidak bisa di tanggal itu</p>
										<p class="m-0 mt-1 text-ket text-tx-2">
											<span class="font-mono">PKT-01</span> Paket Vlog: Rode sudah dipilih terpisah
										</p>
									</div>
									<div class="flex items-center justify-between rounded-lg bg-sf px-3 py-2.5">
										<span class="text-ket text-mu">2 unit · 2 hari</span>
										<span class="font-mono text-judul font-semibold text-tx">Rp 300.000</span>
									</div>
								</div>
							{:else if i === 1}
								<div class="relative flex flex-col gap-3 p-4">
									<span data-cap class="absolute top-3 right-4">
										<Stempel putar={-7} ukuran={11}>SW-1218</Stempel>
									</span>
									<div data-baris>
										<p class="m-0 text-ket font-semibold text-tx-2">Penyewa</p>
										<p
											class="m-0 mt-1 rounded-md border-[1.5px] border-ln-2 bg-sf px-3 py-2 text-kecil text-tx"
										>
											Rara Anindita
										</p>
									</div>
									<div data-baris>
										<p class="m-0 text-ket font-semibold text-tx-2">Nomor WA</p>
										<p
											class="m-0 mt-1 rounded-md border-[1.5px] border-err bg-sf px-3 py-2 font-mono text-kecil text-tx"
										>
											0812 3456
										</p>
										<p class="m-0 mt-1 flex items-center gap-1 text-ket text-err-ink">
											<Ikon nama="seru" ukuran={13} />Minimal 10 angka, awali dengan 08 atau +62.
										</p>
									</div>
									<div data-baris class="flex gap-2">
										{#each ['KTP', 'KTM', 'SIM'] as j (j)}
											<span
												class="rounded-tag px-3 py-1.5 font-mono text-ket {j === 'KTM'
													? 'bg-chip-on text-chip-on-tx'
													: 'border border-ln-2 text-tx-2'}"
											>
												{j}
											</span>
										{/each}
									</div>
									<div data-baris class="grid grid-cols-2 gap-3">
										<div>
											<p class="m-0 text-ket font-semibold text-tx-2">Janji balik</p>
											<p class="m-0 mt-1 font-mono text-kecil whitespace-nowrap text-tx">
												Sab 12 Des · 17.00
											</p>
										</div>
										<div>
											<p class="m-0 text-ket font-semibold text-tx-2">DP</p>
											<p class="m-0 mt-1 font-mono text-kecil text-tx">Rp 100.000</p>
										</div>
									</div>
								</div>
							{:else if i === 2}
								<div class="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_120px]">
									<ul class="m-0 flex list-none flex-col gap-1.5 p-0">
										{#each KOMPONEN as k, j (k)}
											<li class="flex items-center gap-2.5 rounded-md bg-sf px-2.5 py-1.5">
												<span
													data-centang
													class="flex size-5 shrink-0 items-center justify-center rounded-xs bg-pri-btn text-on-pri"
												>
													<Ikon nama="centang" ukuran={13} />
												</span>
												<span class="flex-1 truncate text-label text-tx">{k}</span>
												<span class="font-mono text-ket text-mu">{JUMLAH[j]}</span>
											</li>
										{/each}
									</ul>
									<div class="flex flex-col gap-2">
										<div class="jendela relative overflow-hidden rounded-md">
											<Foto
												src="/foto/unit/cam-04-2.webp"
												alt=""
												class="aspect-[4/3] sm:aspect-auto sm:h-[150px]"
												sizes="120px"
											/>
										</div>
										<span data-cap class="self-start"><Stempel putar={-8} ukuran={11}>Di luar</Stempel></span>
									</div>
								</div>
							{:else}
								<div class="flex flex-col gap-3 p-4">
									<div class="grid grid-cols-2 gap-2">
										{#each [{ f: 'keluar', t: 'Keluar' }, { f: 'kembali', t: 'Kembali' }] as k (k.f)}
											<div class="jendela relative overflow-hidden rounded-md">
												<Foto
													src="/foto/kondisi/sw-1207-{k.f}.webp"
													alt=""
													class="aspect-[4/3]"
													sizes="200px"
												/>
												<span
													class="absolute bottom-1.5 left-1.5 rounded-xs bg-sf px-1.5 py-0.5 font-mono text-mikro text-tx"
												>
													{k.t}
												</span>
											</div>
										{/each}
									</div>
									<div class="relative rounded-lg bg-sf px-3.5 py-3">
										<div class="flex flex-col gap-1.5 font-mono text-ket">
											<div data-baris class="flex justify-between text-tx-2">
												<span>Telat 2 jam × 15.000</span><span>30.000</span>
											</div>
											<div data-baris class="flex justify-between text-late-ink">
												<span>Baterai NP-FW50 kurang 1</span><span>75.000</span>
											</div>
											<div
												data-baris
												class="mt-1 flex justify-between border-t border-dashed border-ln pt-2 text-sedang font-semibold text-tx"
											>
												<span>Total</span><span>Rp 105.000</span>
											</div>
										</div>
										<span data-cap class="absolute -top-3 right-3">
											<Stempel warna="ok" putar={-8} ukuran={14}>Lunas</Stempel>
										</span>
									</div>
									<p data-baris class="m-0 flex items-center gap-2 text-ket text-tx-2">
										<span class="text-ok"><Ikon nama="centang" ukuran={14} /></span>KTP Dimas sudah
										dikembalikan
									</p>
								</div>
							{/if}
						</div>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	/* Sudut jendela bidik di foto kondisi (DESIGN.md bagian 6, Terima barang). */
	.jendela::after {
		content: '';
		position: absolute;
		inset: 6px;
		pointer-events: none;
		border: 2px solid var(--sf);
		mask:
			linear-gradient(black 0 0) top left / 12px 12px no-repeat,
			linear-gradient(black 0 0) top right / 12px 12px no-repeat,
			linear-gradient(black 0 0) bottom left / 12px 12px no-repeat,
			linear-gradient(black 0 0) bottom right / 12px 12px no-repeat;
		opacity: 0.9;
	}

	/* L4 desktop: bagian disematkan, teks langkah di kiri, satu layar di kanan (diatur landing.ts). */
	.alur:global(.pin) {
		height: 100svh;
	}
	.rel {
		border-image: linear-gradient(to bottom, var(--perf-board) 80%, transparent) 1;
	}
	.alur:global(.pin) .isi {
		--lebar-layar: min(40vw, 480px);
		position: relative;
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-block: 88px 40px;
		padding-right: calc(48px + var(--lebar-layar));
	}
	.alur:global(.pin) h2 {
		font-size: clamp(2rem, 1.2rem + 1.6vw, 3rem);
	}
	.alur:global(.pin) ol {
		margin-top: 32px;
		gap: 24px;
	}
	.alur:global(.pin) .langkah {
		display: block;
	}
	.alur:global(.pin) .layar {
		position: absolute;
		right: 48px;
		top: 0;
		bottom: 0;
		margin-block: auto;
		height: max-content;
		width: var(--lebar-layar);
		max-width: none;
	}
	.alur:global(.pin) h3 {
		font-size: var(--text-besar);
	}
	@media (max-height: 820px) {
		.alur:global(.pin) .pengantar {
			display: none;
		}
		.alur:global(.pin) ol {
			gap: 20px;
		}
	}
</style>

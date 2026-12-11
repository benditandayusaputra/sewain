<script lang="ts">
	// App icon + wordmark "sewain" huruf kecil. Ikon diambil dari berkas logo (warna merek tetap).
	let {
		ukuran = 30,
		teks = 19,
		sembunyikanTeks = false
	}: { ukuran?: number; teks?: number; sembunyikanTeks?: boolean } = $props();
</script>

<span class="inline-flex items-center gap-2">
	<img src="/logo/sewain-app-icon.svg" alt="" width={ukuran} height={ukuran} class="shrink-0" />
	<span
		class="font-merek leading-none font-extrabold tracking-[-0.03em] {sembunyikanTeks ? 'sr-only' : ''}"
		style="font-size: {teks}px"
	>
		sewain
	</span>
</span>

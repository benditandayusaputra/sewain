<script lang="ts">
	import { rupiah } from '$lib/format';
	let { nilai, class: kelas = '' }: { nilai: number; class?: string } = $props();
</script>

<span class="font-mono whitespace-nowrap {kelas}">{rupiah(nilai)}</span>

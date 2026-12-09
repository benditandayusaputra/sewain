<script lang="ts">
	let { kode, class: kelas = '' }: { kode: string; class?: string } = $props();
</script>

<span
	class="inline-block shrink-0 rounded-[3px_8px_8px_3px] border border-ln py-0.5 pr-[7px] pl-[5px] font-mono text-[10px] text-mu {kelas}"
>
	{kode}
</span>

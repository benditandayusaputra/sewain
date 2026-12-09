<script lang="ts">
	import { gambarCentang } from '$lib/motion';
	import type { HTMLInputAttributes } from 'svelte/elements';
	// Checkbox asli dengan centang yang tergambar (A9). Label disediakan pemanggil.
	let {
		checked = $bindable(false),
		...rest
	}: { checked?: boolean } & Omit<HTMLInputAttributes, 'type' | 'checked'> = $props();
</script>

<span class="relative inline-flex size-5 shrink-0">
	<input
		type="checkbox"
		bind:checked
		class="peer size-5 cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-ln-2 bg-sf checked:border-pri-btn checked:bg-pri-btn"
		{...rest}
	/>
	<svg aria-hidden="true" viewBox="0 0 24 24" class="pointer-events-none absolute inset-0 size-5 text-on-pri">
		<path
			d="m6 12.5 4 4 8-9"
			fill="none"
			stroke="currentColor"
			stroke-width="2.6"
			stroke-linecap="round"
			stroke-linejoin="round"
			use:gambarCentang={checked}
		/>
	</svg>
</span>

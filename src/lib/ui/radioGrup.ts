// Pola ARIA radiogroup: satu titik Tab (radio yang aktif), panah memindah dan langsung memilih.
// Pakai: <div role="radiogroup" use:radioGrup> berisi tombol role="radio" dengan aria-checked.
export function radioGrup(wadah: HTMLElement) {
	const radio = () => [...wadah.querySelectorAll<HTMLElement>('[role="radio"]')];
	const atur = () => {
		const semua = radio();
		const aktif = semua.find((r) => r.getAttribute('aria-checked') === 'true') ?? semua[0];
		for (const r of semua) r.tabIndex = r === aktif ? 0 : -1;
	};
	const tombol = (e: KeyboardEvent) => {
		const semua = radio();
		const i = semua.indexOf(document.activeElement as HTMLElement);
		if (i < 0) return;
		const langkah = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		const ke =
			e.key === 'Home'
				? 0
				: e.key === 'End'
					? semua.length - 1
					: langkah
						? (i + langkah + semua.length) % semua.length
						: -1;
		if (ke < 0) return;
		e.preventDefault();
		semua[ke].click();
		semua[ke].focus();
	};
	const amati = new MutationObserver(atur);
	amati.observe(wadah, {
		subtree: true,
		attributes: true,
		attributeFilter: ['aria-checked'],
		childList: true
	});
	wadah.addEventListener('keydown', tombol);
	atur();
	return {
		destroy() {
			amati.disconnect();
			wadah.removeEventListener('keydown', tombol);
		}
	};
}

// D01: ukuran huruf, sudut, dan warna hanya lewat token. Menjaga supaya nilai manual tidak kembali.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const akar = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
function berkas(dir: string): string[] {
	return readdirSync(dir).flatMap((n) => {
		const p = join(dir, n);
		return statSync(p).isDirectory() ? berkas(p) : p.endsWith('.svelte') ? [p] : [];
	});
}

it('komponen tidak memakai ukuran huruf, sudut, atau warna hex manual', () => {
	const langgar: string[] = [];
	for (const f of berkas(akar)) {
		const isi = readFileSync(f, 'utf8');
		for (const [pola, nama] of [
			[/\btext-\[\d+(\.\d+)?(px|rem)\]/g, 'ukuran huruf'],
			[/\brounded-\[\d/g, 'sudut'],
			[/(?:class|style)="[^"]*#[0-9a-fA-F]{3,8}\b/g, 'warna hex']
		] as const)
			for (const m of isi.matchAll(pola))
				langgar.push(`${f.slice(akar.length)}: ${nama} ${m[0].slice(0, 40)}`);
	}
	expect(langgar).toEqual([]);
});

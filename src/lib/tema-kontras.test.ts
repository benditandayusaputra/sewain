// D03: rasio kontras pasangan warna penting di semua gaya dan mode, dibaca langsung dari design/tokens.css.
// Warna tembus pandang (gaya Kaca) dikomposit di atas --bg; wallpaper diabaikan karena cahayanya lembut.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../design/tokens.css', import.meta.url), 'utf8');

type RGBA = [number, number, number, number];

function blok(selektor: RegExp): Record<string, string> {
	const out: Record<string, string> = {};
	for (const m of css.matchAll(new RegExp(`${selektor.source}[^{]*\\{([^}]*)\\}`, 'g'))) {
		for (const d of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[d[1]] = d[2].trim();
	}
	return out;
}

function pisahLightDark(v: string, mode: 0 | 1): string {
	const m = v.match(/^light-dark\((.*)\)$/s);
	if (!m) return v;
	let dalam = 0;
	for (let i = 0; i < m[1].length; i++) {
		const c = m[1][i];
		if (c === '(') dalam++;
		else if (c === ')') dalam--;
		else if (c === ',' && dalam === 0) return (mode ? m[1].slice(i + 1) : m[1].slice(0, i)).trim();
	}
	throw new Error(`light-dark tidak valid: ${v}`);
}

function warna(v: string): RGBA {
	const hex = v.match(/^#([0-9a-f]{6})$/i);
	if (hex) {
		const n = parseInt(hex[1], 16);
		return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
	}
	const rgba = v.match(/^rgba?\(([^)]+)\)$/);
	if (rgba) {
		const [r, g, b, a = '1'] = rgba[1].split(',').map((s) => s.trim());
		return [+r, +g, +b, +a];
	}
	throw new Error(`warna tidak dikenal: ${v}`);
}

const atas = (f: RGBA, b: RGBA): RGBA => [
	f[0] * f[3] + b[0] * (1 - f[3]),
	f[1] * f[3] + b[1] * (1 - f[3]),
	f[2] * f[3] + b[2] * (1 - f[3]),
	1
];

function luminans([r, g, b]: RGBA) {
	const k = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
	return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
}
export function rasio(a: RGBA, b: RGBA) {
	const [x, y] = [luminans(a), luminans(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

const dasar = blok(/:root(?![\w[])/);
const gaya = {
	meja: {},
	studio: blok(/:root\[data-gaya="studio"\]/),
	kaca: blok(/:root\[data-gaya="kaca"\]/),
	kontras: blok(/:root\[data-gaya="kontras"\]/)
};

// [depan, belakang, minimum]
const PASANGAN: [string, string, number][] = [
	['--tx', '--bg', 7],
	['--tx', '--sf', 7],
	['--tx-2', '--sf', 4.5],
	['--mu', '--bg', 4.5],
	['--mu', '--sf', 4.5],
	['--tx', '--board', 4.5],
	['--mu', '--board', 4.5],
	['--link', '--sf', 4.5],
	['--link', '--bg', 4.5],
	['--pri-ink', '--sf', 4.5],
	['--on-pri', '--pri-btn', 4.5],
	['--late-ink', '--sf', 4.5],
	['--late-ink', '--late-soft', 4.5],
	['--err-ink', '--sf', 4.5],
	['--ok', '--sf', 4.5],
	['--chip-on-tx', '--chip-on', 4.5],
	['--tip-tx', '--tip-bg', 4.5],
	['--on-rent', '--rent', 4.5],
	['--on-late', '--late', 4.5],
	['--pri', '--sf', 3],
	['--pri', '--bg', 3],
	['--stamp', '--sf', 4.5],
	['--stamp', '--bg', 4.5],
	['--late', '--sf', 3],
	['--ln-2', '--sf', 3],
	['--fokus', '--bg', 3],
	['--fokus', '--sf', 3]
];

describe('kontras token', () => {
	for (const [nama, timpa] of Object.entries(gaya)) {
		for (const mode of [0, 1] as const) {
			const t = { ...dasar, ...timpa };
			const ambil = (k: string, latar?: RGBA): RGBA => {
				let v = t[k];
				for (let i = 0; v?.startsWith('var('); i++) v = t[v.slice(4, -1)];
				if (!v) throw new Error(`${k} tidak ada di gaya ${nama}`);
				const c = warna(pisahLightDark(v, mode));
				return c[3] < 1 ? atas(c, latar ?? ambil('--bg')) : c;
			};
			it(`${nama} ${mode ? 'gelap' : 'terang'}`, () => {
				const gagal: string[] = [];
				const bg = ambil('--bg');
				const sf = ambil('--sf', bg);
				for (const [d, b, min] of PASANGAN) {
					const belakang =
						b === '--sf' ? sf : b === '--late-soft' || b === '--board' ? ambil(b, bg) : ambil(b, bg);
					const r = rasio(ambil(d, belakang), belakang);
					if (r < min) gagal.push(`${d} di ${b}: ${r.toFixed(2)} < ${min}`);
				}
				expect(gagal).toEqual([]);
			});
		}
	}
});

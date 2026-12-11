// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { radioGrup } from './radioGrup';

it('hanya radio aktif yang bisa di-Tab, panah memilih radio berikutnya', async () => {
	document.body.innerHTML = `<div role="radiogroup">${['a', 'b', 'c']
		.map((id, i) => `<button role="radio" id="${id}" aria-checked="${i === 1}"></button>`)
		.join('')}</div>`;
	const wadah = document.querySelector<HTMLElement>('[role=radiogroup]')!;
	const [a, b, c] = ['a', 'b', 'c'].map((id) => document.getElementById(id)!);
	for (const r of [a, b, c])
		r.addEventListener('click', () => {
			for (const x of [a, b, c]) x.setAttribute('aria-checked', String(x === r));
		});
	const aksi = radioGrup(wadah);
	expect([a, b, c].map((r) => r.tabIndex)).toEqual([-1, 0, -1]);

	b.focus();
	b.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
	await new Promise((r) => setTimeout(r));
	expect(document.activeElement).toBe(c);
	expect(c.getAttribute('aria-checked')).toBe('true');
	expect([a, b, c].map((r) => r.tabIndex)).toEqual([-1, -1, 0]);

	c.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
	await new Promise((r) => setTimeout(r));
	expect(document.activeElement).toBe(a); // berputar ke awal
	aksi.destroy();
});

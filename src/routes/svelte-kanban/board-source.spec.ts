import { describe, it, expect } from 'vitest';
import { boardFile, findBlock, shownCode, steps } from './board-source.js';
import { highlightLine } from './highlight.js';

const lines = shownCode.split('\n');

describe('kanban page code', () => {
	it('copies a file that imports the published package', () => {
		expect(boardFile).toContain("from '@thisux/sveltednd'");
		expect(boardFile).not.toContain('$lib');
		expect(boardFile).toContain('<style>');
		expect(shownCode).not.toContain('<style>');
	});

	it('points each step at its own block', () => {
		const blocks = steps.map(({ lines: { from, to } }) => [lines[from].trim(), lines[to].trim()]);
		expect(blocks).toEqual([
			['let cards = $state<Card[]>([', ']);'],
			['function onDrop({ draggedItem, targetContainer }: DragDropState<Card>) {', '}'],
			['<section', '>'],
			['<article', '>']
		]);
	});

	it('fails loudly when the code no longer has a block', () => {
		expect(() => findBlock('nope', '}')).toThrow('nope');
	});

	it('keeps every character when highlighting', () => {
		for (const line of lines) {
			expect(
				highlightLine(line)
					.map((token) => token.text)
					.join('')
			).toBe(line);
		}
	});
});

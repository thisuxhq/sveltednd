import raw from './Board.svelte?raw';

/**
 * The file people copy. Board.svelte imports from $lib so it is type-checked with
 * the library; readers need the package name instead.
 */
export const boardFile = raw.replace("'$lib/index.js'", "'@thisux/sveltednd'").trim() + '\n';

/** The part shown on the page: everything above the plain styling. */
export const shownCode = boardFile.slice(0, boardFile.indexOf('<style>')).trim();

export type LineRange = { from: number; to: number };

/**
 * Finds a block in the shown code, from the line starting with `opening` to the
 * first later line at the same indent starting with `closing`. Zero-based, inclusive.
 */
export function findBlock(opening: string, closing: string): LineRange {
	const lines = shownCode.split('\n');
	const from = lines.findIndex((line) => line.trimStart().startsWith(opening));
	if (from === -1) throw new Error(`Board.svelte has no line starting with "${opening}"`);
	const indent = lines[from].slice(0, lines[from].length - lines[from].trimStart().length);
	const to = lines.findIndex((line, i) => i > from && line.startsWith(indent + closing));
	if (to === -1) throw new Error(`Board.svelte has no "${closing}" closing "${opening}"`);
	return { from, to };
}

export const steps = [
	{
		title: 'keep every card in one list',
		text: 'each card stores the name of its column. that is all the state you need.',
		lines: findBlock('let cards', ']);'),
		snippet: `let cards = $state<Card[]>([
  {
    id: 1,
    title: 'write the docs',
    column: 'to do'
  }
]);`
	},
	{
		title: 'move the card when it drops',
		text: 'the library tells you which card moved and where. you update the list.',
		lines: findBlock('function onDrop', '}'),
		snippet: `const rest = cards.filter(
  (c) => c.id !== draggedItem.id
);
cards = [
  ...rest,
  {
    ...draggedItem,
    column: targetContainer
  }
];`
	},
	{
		title: 'let each column take cards',
		text: 'add attachDroppable to the column and give it a name.',
		lines: findBlock('<section', '>'),
		snippet: `<section
  {@attach attachDroppable<Card>(() => ({
    container: column,
    callbacks: { onDrop }
  }))}
>`
	},
	{
		title: 'make each card draggable',
		text: 'add attachDraggable to the card and pass the card along as its data.',
		lines: findBlock('<article', '>'),
		snippet: `<article
  {@attach attachDraggable(() => ({
    container: column,
    dragData: card
  }))}
>`
	}
];

export type Token = { text: string; kind: 'plain' | 'keyword' | 'string' | 'name' };

const PATTERN = new RegExp(
	[
		`(?<string>'[^']*'|"[^"]*")`,
		'(?<keyword>[#/]each\\b|@attach\\b|\\b(?:import|from|type|const|let|function|if|return|as)\\b)',
		'(?<name></?[a-z][a-z0-9]*\\b|\\battach\\w+(?=[<(])|\\bfilter(?=\\())'
	].join('|'),
	'g'
);

/** Splits one line of Board.svelte into coloured pieces. Only knows that file's syntax. */
export function highlightLine(line: string): Token[] {
	const tokens: Token[] = [];
	let end = 0;
	for (const match of line.matchAll(PATTERN)) {
		if (match.index > end) tokens.push({ text: line.slice(end, match.index), kind: 'plain' });
		const { string, keyword } = match.groups ?? {};
		tokens.push({ text: match[0], kind: string ? 'string' : keyword ? 'keyword' : 'name' });
		end = match.index + match[0].length;
	}
	if (end < line.length) tokens.push({ text: line.slice(end), kind: 'plain' });
	return tokens;
}

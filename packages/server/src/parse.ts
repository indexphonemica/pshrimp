import { IS_IPHON } from './env';
import { Query, QueryTree, PropertyQuery, AllophoneQuery, type QueryNode } from './query';
import * as props from './props';

export class ParserError extends Error {}

// TODO think hard about the `pop()!`s
export function parse(s: string): QueryNode {
	var tokens = Stream(s.split(' ').filter(x => x !== ''));
	var query_stack: QueryNode[] = [];

	while (!tokens.eof()) {
		var curr = tokens.peek();

		if (is_qualifier(curr)) {
			var [gtlt, num] = parse_qualifier(tokens.next() as string);
			if (is_qualificand(tokens.peek())) {
				var term = parse_qualificand(tokens.next() as string);
				query_stack.push(new Query(
					is_contains(gtlt, num)
				,	term
				,	num
				,   gtlt || '='
				))
			} else if (is_phoneme(tokens.peek())) {
				var phoneme = parse_phoneme(tokens.next() as string);
				query_stack.push(new Query(
					num > 0
				,	phoneme
				))
			} else {
				throw new ParserError(`Qualifier ${curr} followed by non-qualificand/phoneme ${tokens.peek()}`);
			}
		} else if (is_phoneme(curr)) {
			// Look ahead to see if this is an allophone query.
			var phoneme = parse_phoneme(tokens.next() as string);

			if (is_allophone_divider(tokens.peek())) {
				// I really don't want to have to do subroutines.
				// So instead, we have a top-level if check for this, and we push half-formed allophone queries
				// and pop them later.
				query_stack.push(new AllophoneQuery(phoneme, null));
			} else {
				query_stack.push(new Query(true, phoneme));
			}
		} else if (is_conjunction(curr)) {
			add_conjunction(query_stack, curr);
			tokens.next();
		} else if (is_property(tokens.peek())) {
			var [prop_name, prop_value, contains] = parse_property(tokens.next() as string);
			query_stack.push(new PropertyQuery(
				props.column(prop_name)
			,	prop_value
			,	props.table(prop_name)
			,	contains
			));
		} else if (is_filter(curr)) {
			// If we're supposed to exclude marginal/loan phonemes in the last query,
			// pop it off the query stack and mutate the properties as needed.
			var last = query_stack.pop()!;
			if (!(last.kind === 'query')) throw new ParserError(`Filter ${curr} applied to non-query`)
			var filter_mapping: Record<string, string> = {'-m': 'marginal', '-l': 'loan'};
			(last as any)['include_' + filter_mapping[tokens.peek() as string]] = false;
			query_stack.push(last);
			tokens.next();
		} else if (is_qualificand(curr)) {
			// Currently, the only situation where we should hit this is if there's an allophone query
			// that begins with a qualificand (= a feature bundle).
			// This is a little confusing, but damned if I can think of a better way to do it,
			// at least without complicating the parser much more than I care to.
			// But allophone expressions really ought to be infix, parser difficulty be damned,
			// because everyone uses the a > b / _c format anyway.
			var qualificand = parse_qualificand(tokens.next() as string);
			if (!is_allophone_divider(tokens.peek())) {
				throw new ParserError(`Expected allophone divider in place of ${tokens.peek()}`);
			}
			query_stack.push(new AllophoneQuery(qualificand, null));
		} else if (is_allophone_divider(curr)) {
			var last = query_stack.pop()!;
			if (!(last.kind === 'allophonequery')) {
				throw new ParserError(`Expected allophone divider in place of ${curr}`);
			}

			// discard
			tokens.next();

			// see if we can make a valid allophone query
			var right: string | Record<string, string>;
			curr = tokens.peek();

			if (is_phoneme(curr)) {
				right = parse_phoneme(curr);
			} else if (is_qualificand(curr)) {
				if (!IS_IPHON) {
					throw new ParserError(`Right-hand feature bundles in PHOIBLE allophonic rule queries are unsupported (at ${curr})`);
				}
				right = parse_qualificand(curr);
			} else {
				throw new ParserError(`Expected phoneme or qualificand in place of ${tokens.peek()}`);
			}

			last.right = right;
			query_stack.push(last);
			tokens.next();
		} else {
			throw new ParserError(`Invalid token ${curr}`);
		}
	}
	// TODO: should have error checking here, query stack length should always be 1
	// maybe not necessary? but what the hell, just in case
	while (query_stack.length > 1) {
		add_conjunction(query_stack, "AND");
	}
	return query_stack[0]
}

// -------------
// -- private --
// -------------

function is_contains(gtlt: string | null, num: number): boolean {
	return num > 0 || (num == 0 && gtlt == '>');
}

interface TokenStream {
	next(): string | undefined;
	peek(): string;
	eof(): boolean;
}

function Stream(arr: string[]): TokenStream {
	return {
		next: next
	,	peek: peek
	,	eof: eof
	}
	function next() {
		return arr.shift();
	}
	function peek() {
		return arr[0];
	}
	function eof() {
		return arr.length == 0;
	}
}

function is_qualifier(s: string): boolean {
	if (s === 'no') return true;
	if (s === 'any') return true;
	return s.search(/^[<>]?[0-9]+$/) == 0;
}
function is_qualificand(s: string): boolean {
	var t = s.replace(/,/g, '');
	return t.search(/[+-]+[a-z_]+/) == 0;
}
function is_property(s: string): boolean {
	return s.search(/\:/) > -1;
}
function is_phoneme(s: string): boolean {
	return s.search(/\/[^\/]+\//) == 0;
}
function is_conjunction(s: string): boolean {
	if (s === 'and' || s === 'or' || s === '&' || s === '|') return true;
	return false;
}
function is_filter(s: string): boolean {
	if (s === '-m' || s === '-l') return true;
	return false;
}
function is_allophone_divider(s: string): boolean {
	return s === '>';
}

// sanitization stuff - hopefully this works. also replace IPA lookalikes so you can search for /g/ instead of the ridiculous one-story ɡ
// TODO: it would be ideal to split this out into a different file
// since parse.js shouldn't vary between IPHON and PHOIBLE
const not_a_phoneme = /[^A-Za-zÀ-ÖØ-öø-ÿ\u0100-\u02FF\u03B0-\u03FF\u1D00-\u1DBF\uA270-\uA2FF\u2C60-\u2C7F\u0300-\u03FF\u207F\u2193]/g;
const not_a_property = /[^A-Za-z0-9_]/g
function sanitize_property(s: any) {
	return s.replace(not_a_property, '');
}
function fix_ipa_lookalikes(s: string) {
	// IPHON stores ASCII <g>; PHOIBLE uses the Unicode single-story ɡ.
	// So we need to check which DB we're running on, to see if we need to replace ASCII <g> or not.
	// Here we also replace ! | with their corresponding click letters,
	// ' with MODIFIER LETTER APOSTROPHE (sometimes used for glottalization in PHOIBLE), 
	// and : with the IPA length modifier
	const res = s.replace(/\!/g,'\u01C3').replace(/\|/g,'\u01c0').replace(/\'/g,'\u02BC').replace(/:/g,'\u02d0');
	if (process.env.IS_IPHON) {
		return res
	} else {
		return res.replace(/g/g,'\u0261');
	}
}

function parse_qualifier(s: string): [string | null, number] {
	if (s === 'no') return [null, 0];
	if (s === 'any') return ['>', 0];
	var gtlt: string | null = null;
	if (s[0] == '>' || s[0] == '<') {
		gtlt = s[0];
		s = s.slice(1, s.length);
	}
	var num = +s;
	return [gtlt, num]
}
function parse_phoneme(s: string): string {
	return fix_ipa_lookalikes(s.replace(/\//g, '')).replace(not_a_phoneme, '');
}
function parse_qualificand(s: string): Record<string, string> {
	var term: Record<string, string> = {};
	var s_split = s.split(';');
	for (let section_key in s_split) {
		let section = s_split[section_key];
		let feature_vals = (section.replace(/,/g,'').match(/[+-]+/) as RegExpMatchArray)[0];
		feature_vals = feature_vals.split('').join(',');
		let feature = (section.match(/[a-z_]+/) as RegExpMatchArray)[0];
		term[feature] = feature_vals;
	}
	return term;
}
function parse_property(s: string): [string, string, boolean] {
	if (s.split(':').length == 2) {
		var arr = s.split(':');
		var contains = true;
		if (arr[0][0] === '!') {
			contains = false;
			arr[0] = arr[0].slice(1);
		}
		return [sanitize_property(arr[0]), sanitize_property(arr[1]).replace(/_/g,' '), contains]
	} else {
		throw new ParserError(`Invalid property ${s}`);
	}
}

function add_conjunction(stack: QueryNode[], conj: string): QueryNode[] {
	var r = stack.pop() as QueryNode;
	var l = stack.pop() as QueryNode;
	var relation = ({'AND': 'AND', '&': 'AND', 'OR': 'OR', '|': 'OR'} as Record<string, string>)[conj.toUpperCase()];
	stack.push(new QueryTree(l, relation, r));
	return stack;
}
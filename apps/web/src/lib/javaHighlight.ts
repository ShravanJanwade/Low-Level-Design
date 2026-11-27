/**
 * A small Java tokenizer for read-only code blocks. It knows exactly the categories the code theme
 * colors (keywords, types, strings, numbers, annotations, comments) and splits multi-line tokens
 * so every line can be rendered, linked and highlighted on its own.
 */

export type TokenKind = 'keyword' | 'type' | 'string' | 'number' | 'annotation' | 'comment' | 'plain';

export type Token = { kind: TokenKind; text: string };

const KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'const', 'continue',
  'default', 'do', 'double', 'else', 'enum', 'extends', 'final', 'finally', 'float', 'for', 'goto', 'if',
  'implements', 'import', 'instanceof', 'int', 'interface', 'long', 'native', 'new', 'package', 'private',
  'protected', 'public', 'return', 'short', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this',
  'throw', 'throws', 'transient', 'try', 'void', 'volatile', 'while', 'true', 'false', 'null', 'var',
  'record', 'sealed', 'permits', 'yield', 'non-sealed',
]);

const NUMBER = /^(0[xX][0-9a-fA-F_]+[lL]?|0[bB][01_]+[lL]?|(\d[\d_]*\.?[\d_]*|\.\d[\d_]*)([eE][+-]?\d+)?[lLfFdD]?)/;
const IDENT = /^[A-Za-z_$][\w$]*/;

function readString(src: string, start: number): number {
  if (src.startsWith('"""', start)) {
    const end = src.indexOf('"""', start + 3);
    return end === -1 ? src.length : end + 3;
  }
  const quote = src[start];
  let i = start + 1;
  while (i < src.length && src[i] !== quote && src[i] !== '\n') {
    i += src[i] === '\\' ? 2 : 1;
  }
  return Math.min(i + 1, src.length);
}

/** Tokenizes a whole source file into a flat list of tokens (tokens may contain newlines). */
export function tokenizeJava(src: string): Token[] {
  const tokens: Token[] = [];
  let plain = '';
  const flush = () => {
    if (plain) tokens.push({ kind: 'plain', text: plain });
    plain = '';
  };
  const push = (kind: TokenKind, text: string) => {
    flush();
    tokens.push({ kind, text });
  };

  let i = 0;
  while (i < src.length) {
    const ch = src[i] as string;
    const rest = src.slice(i, i + 3);
    if (rest.startsWith('//')) {
      const end = src.indexOf('\n', i);
      const stop = end === -1 ? src.length : end;
      push('comment', src.slice(i, stop));
      i = stop;
    } else if (rest.startsWith('/*')) {
      const end = src.indexOf('*/', i + 2);
      const stop = end === -1 ? src.length : end + 2;
      push('comment', src.slice(i, stop));
      i = stop;
    } else if (ch === '"' || ch === "'") {
      const stop = readString(src, i);
      push('string', src.slice(i, stop));
      i = stop;
    } else if (ch === '@' && IDENT.test(src.slice(i + 1, i + 2))) {
      const match = IDENT.exec(src.slice(i + 1));
      const name = match ? match[0] : '';
      push(name === 'interface' ? 'keyword' : 'annotation', `@${name}`);
      i += name.length + 1;
    } else if (/\d/.test(ch) || (ch === '.' && /\d/.test(src[i + 1] ?? ''))) {
      const match = NUMBER.exec(src.slice(i));
      const text = match ? match[0] : ch;
      push('number', text);
      i += text.length;
    } else if (IDENT.test(ch)) {
      const match = IDENT.exec(src.slice(i));
      const word = match ? match[0] : ch;
      if (word === 'non' && src.startsWith('non-sealed', i)) {
        push('keyword', 'non-sealed');
        i += 'non-sealed'.length;
        continue;
      }
      if (KEYWORDS.has(word)) push('keyword', word);
      else if (/^[A-Z]/.test(word) && /[a-z]/.test(word)) push('type', word);
      else plain += word;
      i += word.length;
    } else {
      plain += ch;
      i += 1;
    }
  }
  flush();
  return tokens;
}

/** Splits tokens into lines; a token that spans lines is cut at each newline. */
export function tokenizeJavaLines(src: string): Token[][] {
  const lines: Token[][] = [[]];
  for (const token of tokenizeJava(src.replace(/\r\n?/g, '\n').replace(/\n$/, ''))) {
    const parts = token.text.split('\n');
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) (lines[lines.length - 1] as Token[]).push({ kind: token.kind, text: part });
    });
  }
  return lines;
}

/** True when `line` mentions `symbol` as a whole identifier. */
export function lineMentions(line: string, symbol: string): boolean {
  if (!symbol) return false;
  const escaped = symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\w$])${escaped}([^\\w$]|$)`).test(line);
}

/**
 * Plain-text helpers for Java source that work without the runner: where comments and literals
 * are, how deep the braces go at the cursor, and the snippets that fit there.
 */

export type SnippetContext = 'statement' | 'member' | 'toplevel';

export type Snippet = {
  prefix: string;
  body: string;
  description: string;
  contexts: SnippetContext[];
  /** Only offered in test files (JUnit). */
  test?: boolean;
};

/** Live templates in the spirit of IntelliJ's: type the prefix, then Tab or pick it from the list. */
export const SNIPPETS: Snippet[] = [
  { prefix: 'psvm', body: 'public static void main(String[] args) {\n\t$0\n}', description: 'main method', contexts: ['member'] },
  { prefix: 'main', body: 'public static void main(String[] args) {\n\t$0\n}', description: 'main method', contexts: ['member'] },
  { prefix: 'sout', body: 'System.out.println($0);', description: 'Print a line', contexts: ['statement'] },
  { prefix: 'soutv', body: 'System.out.println("${1:value} = " + ${1:value});', description: 'Print a value with its name', contexts: ['statement'] },
  { prefix: 'souf', body: 'System.out.printf("$1%n"$0);', description: 'Print formatted text', contexts: ['statement'] },
  { prefix: 'serr', body: 'System.err.println($0);', description: 'Print to standard error', contexts: ['statement'] },
  { prefix: 'fori', body: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}', description: 'Indexed for loop', contexts: ['statement'] },
  { prefix: 'forr', body: 'for (int ${1:i} = ${2:n} - 1; ${1:i} >= 0; ${1:i}--) {\n\t$0\n}', description: 'Indexed loop, last to first', contexts: ['statement'] },
  { prefix: 'iter', body: 'for (${1:var} ${2:item} : ${3:items}) {\n\t$0\n}', description: 'For-each loop', contexts: ['statement'] },
  { prefix: 'ifn', body: 'if (${1:value} == null) {\n\t$0\n}', description: 'If the value is null', contexts: ['statement'] },
  { prefix: 'inn', body: 'if (${1:value} != null) {\n\t$0\n}', description: 'If the value is not null', contexts: ['statement'] },
  { prefix: 'inst', body: 'if (${1:value} instanceof ${2:Type} ${3:typed}) {\n\t$0\n}', description: 'instanceof with a pattern variable', contexts: ['statement'] },
  { prefix: 'trycatch', body: 'try {\n\t$1\n} catch (${2:Exception} e) {\n\t$0\n}', description: 'try with a catch block', contexts: ['statement'] },
  { prefix: 'tryr', body: 'try (${1:var} ${2:resource} = ${3:open()}) {\n\t$0\n}', description: 'try-with-resources', contexts: ['statement'] },
  { prefix: 'thr', body: 'throw new ${1:IllegalArgumentException}("$2");', description: 'Throw an exception', contexts: ['statement'] },
  { prefix: 'sw', body: 'switch (${1:value}) {\n\tcase ${2:FIRST} -> $3;\n\tdefault -> $0;\n}', description: 'switch with arrow cases', contexts: ['statement'] },
  { prefix: 'psf', body: 'public static final ${1:String} ${2:NAME} = $0;', description: 'Public constant', contexts: ['member'] },
  { prefix: 'prsf', body: 'private static final ${1:String} ${2:NAME} = $0;', description: 'Private constant', contexts: ['member'] },
  { prefix: 'prf', body: 'private final ${1:String} ${2:name};', description: 'Private final field', contexts: ['member'] },
  { prefix: 'test', body: '@Test\n@DisplayName("${1:does something}")\nvoid ${2:doesSomething}() {\n\t$0\n}', description: 'JUnit test method', contexts: ['member'], test: true },
  { prefix: 'beforeEach', body: '@BeforeEach\nvoid setUp() {\n\t$0\n}', description: 'Runs before each test', contexts: ['member'], test: true },
  { prefix: 'assertThrows', body: 'assertThrows(${1:IllegalArgumentException}.class, () -> $0);', description: 'Expect an exception', contexts: ['statement'], test: true },
  { prefix: 'class', body: 'public class ${1:Name} {\n\t$0\n}', description: 'Class', contexts: ['toplevel', 'member'] },
  { prefix: 'interface', body: 'public interface ${1:Name} {\n\t$0\n}', description: 'Interface', contexts: ['toplevel', 'member'] },
  { prefix: 'enum', body: 'public enum ${1:Name} {\n\t${2:FIRST}, ${3:SECOND}\n}', description: 'Enum', contexts: ['toplevel', 'member'] },
  { prefix: 'record', body: 'public record ${1:Name}(${2:String value}) {\n}', description: 'Record', contexts: ['toplevel', 'member'] },
];

export const KEYWORDS = [
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'continue', 'default', 'do',
  'double', 'else', 'enum', 'extends', 'final', 'finally', 'float', 'for', 'if', 'implements', 'import',
  'instanceof', 'int', 'interface', 'long', 'new', 'package', 'private', 'protected', 'public', 'return',
  'short', 'static', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws', 'transient', 'try',
  'void', 'volatile', 'while', 'true', 'false', 'null', 'var', 'record', 'sealed', 'permits', 'yield',
];

/** Where comments and literals are, plus the brace depth at the end of {@code text}. */
export function scan(text: string): { inside: boolean; depth: number } {
  let depth = 0;
  let i = 0;
  const n = text.length;
  while (i < n) {
    const c = text[i];
    const next = text[i + 1];
    if (c === '/' && next === '/') {
      const end = text.indexOf('\n', i);
      if (end < 0) return { inside: true, depth };
      i = end + 1;
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end < 0) return { inside: true, depth };
      i = end + 2;
    } else if (c === '"' && text.startsWith('"""', i)) {
      let j = i + 3;
      while (j < n && !text.startsWith('"""', j)) j += text[j] === '\\' ? 2 : 1;
      if (j >= n) return { inside: true, depth };
      i = j + 3;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && text[j] !== c && text[j] !== '\n') j += text[j] === '\\' ? 2 : 1;
      if (j >= n || text[j] === '\n') {
        if (j >= n) return { inside: true, depth };
        i = j;
      } else {
        i = j + 1;
      }
    } else {
      if (c === '{') depth++;
      else if (c === '}') depth = Math.max(0, depth - 1);
      i++;
    }
  }
  return { inside: false, depth };
}

/** The snippet context when the runner can't say: brace depth 0 is the top level, 1 a class body. */
export function guessContext(textBeforeCursor: string): SnippetContext | null {
  const { inside, depth } = scan(textBeforeCursor);
  if (inside) return null;
  return depth === 0 ? 'toplevel' : depth === 1 ? 'member' : 'statement';
}

/** The snippets for a context, test-only ones only in test files. */
export function snippetsFor(context: SnippetContext | null, testFile: boolean): Snippet[] {
  if (!context) return [];
  return SNIPPETS.filter((s) => s.contexts.includes(context) && (testFile || !s.test));
}

/** Distinct identifiers in a file, for suggestions when the runner is offline. */
export function documentWords(text: string, limit = 300): string[] {
  const words = new Set<string>();
  const keywords = new Set(KEYWORDS);
  for (const match of text.matchAll(/[A-Za-z_$][\w$]{2,}/g)) {
    if (!keywords.has(match[0])) words.add(match[0]);
    if (words.size >= limit) break;
  }
  return [...words];
}

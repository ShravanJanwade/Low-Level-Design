import { describe, expect, it } from 'vitest';
import { documentWords, guessContext, scan, snippetsFor, SNIPPETS } from './text';

describe('scan', () => {
  it('counts braces outside comments and literals', () => {
    expect(scan('class A {\n  void f() {\n    String s = "{";\n    // }\n').depth).toBe(2);
  });

  it('knows when the end of the text is inside a comment or a string', () => {
    expect(scan('class A { // note').inside).toBe(true);
    expect(scan('class A { /* open').inside).toBe(true);
    expect(scan('String s = "abc').inside).toBe(true);
    expect(scan('String s = """\n  text').inside).toBe(true);
    expect(scan('String s = "abc";').inside).toBe(false);
  });
});

describe('guessContext', () => {
  it('reads the top level, a class body and a method body from the brace depth', () => {
    expect(guessContext('package a;\n')).toBe('toplevel');
    expect(guessContext('class A {\n  ')).toBe('member');
    expect(guessContext('class A {\n  void f() {\n    ')).toBe('statement');
    expect(guessContext('class A { // ')).toBeNull();
  });
});

describe('snippetsFor', () => {
  it('offers statement snippets in a method and member snippets in a class body', () => {
    expect(snippetsFor('statement', false).map((s) => s.prefix)).toContain('sout');
    expect(snippetsFor('statement', false).map((s) => s.prefix)).not.toContain('psvm');
    expect(snippetsFor('member', false).map((s) => s.prefix)).toContain('psvm');
  });

  it('keeps JUnit snippets to test files', () => {
    expect(snippetsFor('member', false).map((s) => s.prefix)).not.toContain('test');
    expect(snippetsFor('member', true).map((s) => s.prefix)).toContain('test');
  });

  it('has a unique prefix per snippet and only valid tab stops', () => {
    const prefixes = SNIPPETS.map((s) => s.prefix);
    expect(new Set(prefixes).size).toBe(prefixes.length);
    for (const snippet of SNIPPETS) {
      expect(snippet.body).not.toMatch(/TODO/);
      expect(snippet.body.match(/\$\{?\d/g)?.length ?? 0).toBeGreaterThan(0);
    }
  });
});

describe('documentWords', () => {
  it('lists identifiers of three or more characters, without keywords', () => {
    const words = documentWords('public class Cart { private int total; void addItem(Item it) {} }');
    expect(words).toContain('Cart');
    expect(words).toContain('addItem');
    expect(words).not.toContain('public');
    expect(words).not.toContain('it');
  });
});

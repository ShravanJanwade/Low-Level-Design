import { describe, expect, it } from 'vitest';
import { javaPath, renameJavaFile } from './draft';

const giftCard = {
  path: 'dailygrind/cards/GcData.java',
  role: 'main' as const,
  source: 'package dailygrind.cards;\n\n/** Gift card balance. */\npublic class GcData {\n    private long bal;\n\n    public GcData(long bal) {\n        this.bal = bal;\n    }\n\n    static GcData empty() {\n        return new GcData(0);\n    }\n}\n',
};

describe('renaming a workspace file', () => {
  it('renames the file, the class and its constructors, and keeps the package', () => {
    const renamed = renameJavaFile(giftCard, 'dailygrind.cards', 'GiftCard');
    expect(renamed.path).toBe('dailygrind/cards/GiftCard.java');
    expect(renamed.source).toContain('public class GiftCard {');
    expect(renamed.source).toContain('public GiftCard(long bal)');
    expect(renamed.source).toContain('static GiftCard empty()');
    expect(renamed.source).toContain('return new GiftCard(0);');
    expect(renamed.source).not.toMatch(/\bGcData\b/);
  });

  it('moves the file to another package by rewriting its package line', () => {
    const moved = renameJavaFile(giftCard, 'dailygrind.loyalty', 'GcData');
    expect(moved.path).toBe('dailygrind/loyalty/GcData.java');
    expect(moved.source.startsWith('package dailygrind.loyalty;\n\n/** Gift card balance. */')).toBe(true);
  });

  it('adds or removes the package line for the default package', () => {
    const toDefault = renameJavaFile(giftCard, '', 'GcData');
    expect(toDefault.path).toBe('GcData.java');
    expect(toDefault.source.startsWith('/** Gift card balance. */')).toBe(true);
    const back = renameJavaFile(toDefault, 'dailygrind.cards', 'GcData');
    expect(back.source.startsWith('package dailygrind.cards;\n\n')).toBe(true);
  });

  it('only renames whole words', () => {
    const file = { path: 'a/Order.java', role: 'main' as const, source: 'package a;\nclass Order { OrderLine line; Order next; }\n' };
    expect(renameJavaFile(file, 'a', 'Ticket').source).toBe('package a;\nclass Ticket { OrderLine line; Ticket next; }\n');
  });

  it('builds paths from a package and a type name', () => {
    expect(javaPath('dailygrind.cards', 'GiftCard')).toBe('dailygrind/cards/GiftCard.java');
    expect(javaPath('', 'Main')).toBe('Main.java');
  });
});

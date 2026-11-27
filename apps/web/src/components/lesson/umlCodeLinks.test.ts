import { describe, expect, it } from 'vitest';
import type { UmlClass, UmlDiagram } from '@content/types';
import { linkRelationsToCode } from './umlCodeLinks';

const cls = (id: string, name: string, kind: UmlClass['kind'] = 'class'): UmlClass => ({ id, name, kind, fields: [], methods: [], x: 0, y: 0 });

const order = [
  'package shop;',
  '',
  'import java.util.ArrayList;',
  '',
  '/** An order owns its LineItem objects. */',
  'public class Order implements Payable {',
  '    private final List<LineItem> items = new ArrayList<>();',
  '    private Customer customer;',
  '',
  '    void pay(PaymentMethod method) {',
  '        method.charge(total());',
  '    }',
  '}',
].join('\n');

const diagram: UmlDiagram = {
  classes: [cls('order', 'Order'), cls('item', 'LineItem'), cls('customer', 'Customer'), cls('payable', 'Payable', 'interface'), cls('method', 'PaymentMethod', 'interface')],
  relations: [
    { id: 'items', from: 'order', to: 'item', kind: 'composition', field: 'items' },
    { id: 'customer', from: 'order', to: 'customer', kind: 'association' },
    { id: 'payable', from: 'order', to: 'payable', kind: 'realization' },
    { id: 'pays', from: 'order', to: 'method', kind: 'dependency', field: 'method' },
    { id: 'missing', from: 'item', to: 'order', kind: 'association', field: 'order' },
  ],
};

/** The first link for a relationship, as the old map-based tests expect. */
const first = (links: ReturnType<typeof linkRelationsToCode>, id: string) => links.find((l) => l.relationId === id);

describe('linking relationships to code', () => {
  const links = linkRelationsToCode(diagram, [{ path: 'shop/Order.java', source: order }]);

  it('finds the field behind a composition, not the comment that mentions the part', () => {
    expect(first(links, 'items')).toEqual({ relationId: 'items', path: 'shop/Order.java', line: 7 });
  });

  it('finds the first use of the other class when no field is named', () => {
    expect(first(links, 'customer')?.line).toBe(8);
  });

  it('finds the implements clause behind a realization', () => {
    expect(first(links, 'payable')?.line).toBe(6);
  });

  it('finds the parameter behind a dependency', () => {
    expect(first(links, 'pays')?.line).toBe(10);
  });

  it('skips relationships whose class has no file', () => {
    expect(first(links, 'missing')).toBeUndefined();
  });

  it('follows an implements clause that wraps onto the next line', () => {
    const wrapped = 'public class Order\n        implements Payable {\n}';
    expect(first(linkRelationsToCode(diagram, [{ path: 'shop/Order.java', source: wrapped }]), 'payable')?.line).toBe(2);
  });

  it('links both sides of a two-way association', () => {
    const twoWay: UmlDiagram = {
      classes: [cls('customer', 'Customer'), cls('card', 'LoyaltyCard')],
      relations: [{ id: 'r', from: 'customer', to: 'card', kind: 'association', field: 'card', reverseField: 'owner' }],
    };
    const both = linkRelationsToCode(twoWay, [
      { path: 'shop/Customer.java', source: 'class Customer {\n    private LoyaltyCard card;\n}' },
      { path: 'shop/LoyaltyCard.java', source: 'class LoyaltyCard {\n    private int stamps;\n    private final Customer owner;\n}' },
    ]);
    expect(both).toEqual([
      { relationId: 'r', path: 'shop/Customer.java', line: 2 },
      { relationId: 'r', path: 'shop/LoyaltyCard.java', line: 3 },
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import { buildDependencyGraph, layerRanks, stripNonCode } from './dependencies';

const file = (path: string, source: string) => ({ path, source });

describe('dependency graph', () => {
  it('finds a dependency when a class mentions another by name', () => {
    const graph = buildDependencyGraph([
      file('shop/Checkout.java', 'class Checkout { private final PricingStrategy pricing; }'),
      file('shop/PricingStrategy.java', 'interface PricingStrategy { long apply(long cents); }'),
    ]);
    expect(graph.edges).toEqual([{ from: 'Checkout', to: 'PricingStrategy' }]);
    expect(graph.nodes.find((n) => n.name === 'PricingStrategy')?.fanIn).toBe(1);
  });

  it('ignores names in comments and strings', () => {
    const graph = buildDependencyGraph([
      file('a/Order.java', '/** Unlike Invoice, an order can change. */ class Order { String s = "Invoice"; }'),
      file('a/Invoice.java', 'class Invoice {}'),
    ]);
    expect(graph.edges).toEqual([]);
  });

  it('matches whole words only', () => {
    const graph = buildDependencyGraph([
      file('a/OrderService.java', 'class OrderService { OrderServiceHelper helper; }'),
      file('a/Order.java', 'class Order {}'),
      file('a/OrderServiceHelper.java', 'class OrderServiceHelper {}'),
    ]);
    expect(graph.edges).toEqual([{ from: 'OrderService', to: 'OrderServiceHelper' }]);
  });

  it('leaves test classes out of the graph', () => {
    const graph = buildDependencyGraph([file('a/Order.java', 'class Order {}'), file('a/OrderTest.java', 'class OrderTest { Order o; }')]);
    expect(graph.nodes.map((n) => n.name)).toEqual(['Order']);
  });

  it('keeps line breaks when stripping block comments', () => {
    expect(stripNonCode('a\n/* x\ny */\nb').split('\n')).toHaveLength(4);
  });
});

describe('layer ranks', () => {
  it('puts each class one column after the classes that use it', () => {
    const ranks = layerRanks(['Checkout', 'Rule', 'HappyHour'], [
      { from: 'Checkout', to: 'Rule' },
      { from: 'HappyHour', to: 'Rule' },
    ]);
    expect(Object.fromEntries(ranks)).toEqual({ Checkout: 0, Rule: 1, HappyHour: 0 });
  });

  it('uses the longest chain when a class is reached two ways', () => {
    const ranks = layerRanks(['A', 'B', 'C'], [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'A', to: 'C' },
    ]);
    expect(ranks.get('C')).toBe(2);
  });

  it('still gives every class a column when two classes use each other', () => {
    const ranks = layerRanks(['Order', 'Customer'], [
      { from: 'Order', to: 'Customer' },
      { from: 'Customer', to: 'Order' },
    ]);
    expect(ranks.size).toBe(2);
    expect(ranks.get('Order')).not.toBe(ranks.get('Customer'));
  });
});

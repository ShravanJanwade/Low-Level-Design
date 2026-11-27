import type { UmlBuilderTask } from '../types';

const drill: UmlBuilderTask = {
  id: 'drill-daily-grind-order',
  title: 'An order at the Daily Grind',
  prompt:
    'An order is made of line items, and each line item refers to a menu item and a quantity. Menu items exist on their own: many orders can include the same latte. Each order belongs to a customer and is paid by card or in cash, and the order works with any kind of payment without knowing which. Draw the classes and the relationships.',
  palette: ['Order', 'LineItem', 'MenuItem', 'Customer', 'Payment', 'CardPayment', 'CashPayment'],
  target: {
    classes: [
      { id: 'customer', name: 'Customer', kind: 'class', x: 0, y: 2, fields: [], methods: [] },
      { id: 'order', name: 'Order', kind: 'class', x: 26, y: 2, fields: [], methods: [] },
      { id: 'item', name: 'LineItem', kind: 'class', x: 52, y: 2, fields: [], methods: [] },
      { id: 'menu', name: 'MenuItem', kind: 'class', x: 78, y: 2, fields: [], methods: [] },
      { id: 'payment', name: 'Payment', kind: 'interface', x: 26, y: 20, fields: [], methods: [] },
      { id: 'card', name: 'CardPayment', kind: 'class', x: 12, y: 38, fields: [], methods: [] },
      { id: 'cash', name: 'CashPayment', kind: 'class', x: 40, y: 38, fields: [], methods: [] },
    ],
    relations: [
      { id: 'order-customer', from: 'order', to: 'customer', kind: 'association', toMultiplicity: '1', navigable: true },
      { id: 'order-items', from: 'order', to: 'item', kind: 'composition', toMultiplicity: '1..*' },
      { id: 'item-menu', from: 'item', to: 'menu', kind: 'association', toMultiplicity: '1', navigable: true },
      { id: 'order-payment', from: 'order', to: 'payment', kind: 'association', toMultiplicity: '0..1', navigable: true },
      { id: 'card-payment', from: 'card', to: 'payment', kind: 'realization' },
      { id: 'cash-payment', from: 'cash', to: 'payment', kind: 'realization' },
    ],
  },
  hints: {
    'order-items': 'Line items are created for one order and mean nothing without it, so the order owns them: composition.',
    'item-menu': 'A line item only points at a menu item that lives on, shared by many orders: an association, not a diamond.',
    'order-customer': 'An order *knows* its customer, but the customer exists before and after the order: an association.',
    payment: 'Payment is an interface: cards and cash pay in different ways, and the order should not care which.',
  },
};

export default drill;

/** Terms from the problem bank: ride sharing and the payment flow. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'manhattan-distance',
    term: 'Manhattan distance',
    aliases: ['grid distance', 'city-block distance', 'taxicab distance'],
    definition: 'The distance between two points on a grid of streets: the blocks across plus the blocks up, with no diagonal shortcuts.',
    example: 'int blocks = Math.abs(x - other.x()) + Math.abs(y - other.y());',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'surge-pricing',
    term: 'surge pricing',
    aliases: ['surge multiplier'],
    definition: 'Multiplying a price while demand outruns supply, such as fares rising by half when most drivers are already busy.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'payment-authorization',
    term: 'payment authorization',
    aliases: ['authorization hold', 'card authorization'],
    definition: "Asking the card's bank to set money aside for a purchase without moving it yet; a later capture collects it.",
    example: 'Payment held = payments.authorize("order-1", request); // AUTHORIZED, nothing collected yet',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'payment-capture',
    term: 'payment capture',
    aliases: ['capture a payment'],
    definition: 'Collecting money that an authorization set aside. A capture may take less than was held, and the rest goes back to the card.',
    example: 'payments.capture(held.id(), 1500); // collects $15.00 of a $20.00 hold',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'payment-gateway',
    term: 'payment gateway',
    aliases: ['payment provider', 'payment service provider'],
    definition: 'A company whose service talks to card networks and banks for a shop, so the shop can authorize, capture and refund payments.',
    category: 'ood',
    lessons: [],
  },
];

export default terms;

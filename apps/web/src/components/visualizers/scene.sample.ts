import type { PatternScenePreset } from '@content/types';

/**
 * A small Observer scene used by the scene tests and as the reference example in
 * docs/CONTENT-GUIDE.md. Lessons write their own, matching their own Java.
 */
export const sampleScene: PatternScenePreset = {
  title: 'One order, several listeners',
  nodes: [
    { id: 'order', label: 'order : Order', lines: ['status: PLACED'], x: 2, y: 9 },
    { id: 'note', kind: 'note', label: 'a List<OrderListener>', x: 2, y: 17 },
    { id: 'listeners', kind: 'frame', label: 'Listeners', x: 30, y: 3, w: 30, h: 33 },
    { id: 'kitchen', label: 'kitchen : KitchenScreen', x: 32, y: 7 },
    { id: 'app', label: 'app : CustomerApp', x: 32, y: 16 },
    { id: 'loyalty', label: 'loyalty : StampCounter', x: 32, y: 25 },
  ],
  links: [
    { id: 'to-kitchen', from: 'order', to: 'kitchen' },
    { id: 'to-app', from: 'order', to: 'app' },
    { id: 'to-loyalty', from: 'order', to: 'loyalty' },
  ],
  steps: [
    {
      caption: 'Order keeps a list of listeners. It knows only the OrderListener interface, not the screens behind it.',
      code: 'order.subscribe(kitchen); order.subscribe(app);',
      focus: ['order'],
    },
    {
      caption: 'Paying changes the status, and Order tells every listener in its list. Both calls go out together.',
      code: 'order.setStatus(PAID);',
      update: { order: { lines: ['status: PAID'] } },
      signals: [{ path: ['order', 'kitchen'], label: 'statusChanged(PAID)' }, { path: ['order', 'app'] }],
      badges: { kitchen: 'starts the drink' },
    },
    {
      caption: 'A new listener joins at run time. Order.java did not change.',
      code: 'order.subscribe(loyalty);',
      add: ['loyalty', 'to-loyalty'],
      focus: ['loyalty'],
    },
    {
      caption: 'The next change reaches all three. The stamp counter answers once its stamp is added.',
      code: 'order.setStatus(READY);',
      update: { order: { lines: ['status: READY'] } },
      signals: [
        { path: ['order', 'kitchen'], label: 'statusChanged(READY)' },
        { path: ['order', 'app'] },
        { path: ['order', 'loyalty'] },
        { path: ['loyalty', 'order'], label: 'stamp added', back: true, wave: 1 },
      ],
      badges: { app: 'shows "ready"' },
    },
    {
      caption: 'Unsubscribing drops the reference. A listener that never unsubscribes stays reachable, which is how listener leaks start.',
      code: 'order.unsubscribe(app);',
      remove: ['app', 'to-app'],
    },
  ],
};

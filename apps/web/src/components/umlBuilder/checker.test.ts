import { describe, expect, it } from 'vitest';
import type { UmlBuilderTask, UmlClass, UmlDiagram, UmlRelation } from '@content/types';
import { checkUmlBuilder } from './checker';
import { parseMemberLine, parseMembers, toUmlDiagram } from './model';

const cls = (id: string, name: string, kind: UmlClass['kind'] = 'class', extra: Partial<UmlClass> = {}): UmlClass => ({
  id,
  name,
  kind,
  fields: [],
  methods: [],
  x: 0,
  y: 0,
  ...extra,
});
const rel = (id: string, from: string, to: string, kind: UmlRelation['kind']): UmlRelation => ({ id, from, to, kind });

const parkingLot: UmlBuilderTask = {
  id: 'parking-lot',
  title: 'Parking lot',
  prompt: 'Draw it.',
  target: {
    classes: [cls('lot', 'ParkingLot'), cls('floor', 'Floor'), cls('vehicle', 'Vehicle', 'abstract'), cls('car', 'Car')],
    relations: [rel('lot-floor', 'lot', 'floor', 'composition'), rel('car-vehicle', 'car', 'vehicle', 'inheritance')],
  },
};

/** The learner's ids differ from the target's on purpose: matching is by name. */
function learner(relations: UmlRelation[], classes?: UmlClass[]): UmlDiagram {
  return {
    classes: classes ?? [cls('a', 'ParkingLot'), cls('b', 'Floor'), cls('c', 'Vehicle', 'abstract'), cls('d', 'Car')],
    relations,
  };
}

describe('UML builder checker', () => {
  it('gives full marks for the target diagram, wherever the cards are', () => {
    const result = checkUmlBuilder(parkingLot, learner([rel('r1', 'a', 'b', 'composition'), rel('r2', 'd', 'c', 'inheritance')]));
    expect(result.score).toBe(1);
    expect(result.complete).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it('explains a wrong kind of arrow the way the spec asks', () => {
    const result = checkUmlBuilder(parkingLot, learner([rel('r1', 'b', 'a', 'inheritance'), rel('r2', 'd', 'c', 'inheritance')]));
    expect(result.issues.map((i) => i.message)).toContain('ParkingLot *has* its Floor objects and owns them: use composition, not inheritance.');
    expect(result.issues[0]?.learnerIds).toEqual(['r1']);
    // 8 for classes, 1 + 0 + 0 for the wrong arrow (wrong kind, drawn backwards), 3 for the right one
    expect(result.earned).toBe(12);
    expect(result.total).toBe(14);
    expect(result.complete).toBe(false);
  });

  it('uses the drill’s own hint when it has one', () => {
    const task = { ...parkingLot, hints: { 'lot-floor': 'A floor cannot exist without its lot.' } };
    const result = checkUmlBuilder(task, learner([rel('r1', 'a', 'b', 'aggregation'), rel('r2', 'd', 'c', 'inheritance')]));
    expect(result.issues.map((i) => i.message)).toEqual(['A floor cannot exist without its lot.']);
  });

  it('gives two of three points for the right arrow drawn backwards', () => {
    const result = checkUmlBuilder(parkingLot, learner([rel('r1', 'a', 'b', 'composition'), rel('r2', 'c', 'd', 'inheritance')]));
    expect(result.earned).toBe(13);
    expect(result.issues[0]?.message).toBe('The arrow between Car and Vehicle points the wrong way: it goes from the child, Car, to the parent, Vehicle.');
  });

  it('accepts an association drawn in either direction', () => {
    const task: UmlBuilderTask = { id: 't', title: 't', prompt: 'p', target: { classes: [cls('o', 'Order'), cls('c', 'Customer')], relations: [rel('r', 'o', 'c', 'association')] } };
    const result = checkUmlBuilder(task, { classes: [cls('x', 'Order'), cls('y', 'Customer')], relations: [rel('q', 'y', 'x', 'association')] });
    expect(result.complete).toBe(true);
  });

  it('reports a missing class and the arrows that need it', () => {
    const result = checkUmlBuilder(
      parkingLot,
      learner([rel('r2', 'd', 'c', 'inheritance')], [cls('a', 'ParkingLot'), cls('c', 'Vehicle', 'abstract'), cls('d', 'Car')]),
    );
    expect(result.issues.map((i) => i.message)).toEqual([
      'The design needs a class named Floor.',
      'Connect ParkingLot and Floor: ParkingLot *has* its Floor objects and owns them.',
    ]);
    expect(result.classes).toEqual({ correct: 3, total: 4 });
    expect(result.relations).toEqual({ correct: 1, total: 2 });
  });

  it('flags the wrong kind of class', () => {
    const result = checkUmlBuilder(
      parkingLot,
      learner([rel('r1', 'a', 'b', 'composition'), rel('r2', 'd', 'c', 'inheritance')], [cls('a', 'ParkingLot'), cls('b', 'Floor'), cls('c', 'Vehicle'), cls('d', 'Car')]),
    );
    expect(result.issues.map((i) => i.message)).toEqual(['Vehicle should be an abstract class, not a class.']);
    expect(result.score).toBeCloseTo(13 / 14);
  });

  it('takes a point off for each class or arrow that is not in the design', () => {
    const result = checkUmlBuilder(
      parkingLot,
      learner(
        [rel('r1', 'a', 'b', 'composition'), rel('r2', 'd', 'c', 'inheritance'), rel('r3', 'e', 'a', 'association')],
        [cls('a', 'ParkingLot'), cls('b', 'Floor'), cls('c', 'Vehicle', 'abstract'), cls('d', 'Car'), cls('e', 'Ticket')],
      ),
    );
    expect(result.earned).toBe(14);
    expect(result.score).toBeCloseTo(12 / 14);
    expect(result.complete).toBe(false);
    expect(result.issues.map((i) => i.message)).toEqual(['Ticket is not part of this design.', 'The association from Ticket to ParkingLot is not part of this design.']);
  });

  it('matches names without regard to case or generic parameters', () => {
    const task: UmlBuilderTask = { id: 't', title: 't', prompt: 'p', target: { classes: [cls('r', 'Repository', 'interface', { typeParams: 'T' })], relations: [] } };
    expect(checkUmlBuilder(task, { classes: [cls('x', ' repository<T> ', 'interface')], relations: [] }).complete).toBe(true);
  });

  it('notices two classes with the same name', () => {
    const task: UmlBuilderTask = { id: 't', title: 't', prompt: 'p', target: { classes: [cls('o', 'Order')], relations: [] } };
    const result = checkUmlBuilder(task, { classes: [cls('x', 'Order'), cls('y', 'order')], relations: [] });
    expect(result.issues.map((i) => i.message)).toEqual(['There are two classes named order; keep one.']);
  });

  it('checks members when the drill asks for it', () => {
    const task: UmlBuilderTask = {
      id: 't',
      title: 't',
      prompt: 'p',
      checkMembers: true,
      target: {
        classes: [
          cls('o', 'Order', 'class', {
            fields: [{ visibility: '-', name: 'items', type: 'List<LineItem>' }],
            methods: [{ visibility: '+', name: 'total', params: '', returns: 'long' }],
          }),
        ],
        relations: [],
      },
    };
    const mine = toUmlDiagram({
      classes: [{ id: 'x', name: 'Order', kind: 'class', x: 0, y: 0, fieldsText: '+ items: List<LineItem>', methodsText: '+ total(): int' }],
      relations: [],
    });
    const result = checkUmlBuilder(task, mine);
    expect(result.issues.map((i) => i.message)).toEqual(['Order.items should be private (-).', 'Order.total should look like total(): long.']);
    expect(result.earned).toBe(2 + 0.75 + 0.75);
    expect(result.members).toEqual({ correct: 0, total: 2 });
  });
});

describe('multiplicity and navigability', () => {
  const stations: UmlBuilderTask = {
    id: 't',
    title: 't',
    prompt: 'p',
    checkMultiplicity: true,
    target: {
      classes: [cls('order', 'Order'), cls('table', 'Table'), cls('station', 'Station'), cls('barista', 'Barista')],
      relations: [
        { id: 'ot', from: 'order', to: 'table', kind: 'association', navigable: true, fromMultiplicity: '*', toMultiplicity: '0..1' },
        { id: 'sb', from: 'station', to: 'barista', kind: 'association', fromMultiplicity: '0..1', toMultiplicity: '0..1' },
      ],
    },
  };
  const classes = [cls('a', 'Order'), cls('b', 'Table'), cls('c', 'Station'), cls('d', 'Barista')];
  const assoc = (id: string, from: string, to: string, extra: Partial<UmlRelation>): UmlRelation => ({ id, from, to, kind: 'association', ...extra });

  it('gives full marks when the ends and directions match, reading 0..* as *', () => {
    const result = checkUmlBuilder(stations, {
      classes,
      relations: [
        assoc('r1', 'a', 'b', { navigable: true, fromMultiplicity: '0..*', toMultiplicity: '0..1' }),
        assoc('r2', 'd', 'c', { navigable: false, fromMultiplicity: '0..1', toMultiplicity: '0..1' }),
      ],
    });
    expect(result.issues).toEqual([]);
    expect(result.complete).toBe(true);
  });

  it('names the end whose multiplicity is wrong, even when the arrow was drawn from the other class', () => {
    const result = checkUmlBuilder(stations, {
      classes,
      relations: [assoc('r1', 'a', 'b', { navigable: true, fromMultiplicity: '*', toMultiplicity: '1' }), assoc('r2', 'c', 'd', { navigable: false, fromMultiplicity: '0..1', toMultiplicity: '0..1' })],
    });
    expect(result.issues.map((i) => i.message)).toEqual(['Order and Table: the Table end should say 0..1.']);
  });

  it('asks for a two-way association when both directions are used', () => {
    const result = checkUmlBuilder(stations, {
      classes,
      relations: [assoc('r1', 'a', 'b', { navigable: true, fromMultiplicity: '*', toMultiplicity: '0..1' }), assoc('r2', 'c', 'd', { navigable: true, fromMultiplicity: '0..1', toMultiplicity: '0..1' })],
    });
    expect(result.issues.map((i) => i.message)).toEqual(['Both directions are used between Station and Barista, so make the association two-way, with no arrowheads.']);
  });

  it('asks for the arrowhead at the class that is reached', () => {
    const result = checkUmlBuilder(stations, {
      classes,
      relations: [assoc('r1', 'b', 'a', { navigable: true, fromMultiplicity: '0..1', toMultiplicity: '*' }), assoc('r2', 'c', 'd', { navigable: false, fromMultiplicity: '0..1', toMultiplicity: '0..1' })],
    });
    expect(result.issues.map((i) => i.message)).toEqual(['The arrowhead belongs at Table: Order holds the reference, and nobody asks Table for its Order objects.']);
  });

  it('ignores multiplicities and association direction unless the drill asks for them', () => {
    const relaxed = { ...stations, checkMultiplicity: false };
    const result = checkUmlBuilder(relaxed, { classes, relations: [assoc('r1', 'b', 'a', {}), assoc('r2', 'c', 'd', { navigable: true })] });
    expect(result.complete).toBe(true);
  });
});

describe('abstract methods', () => {
  const task: UmlBuilderTask = {
    id: 't',
    title: 't',
    prompt: 'p',
    checkMembers: true,
    target: {
      classes: [
        cls('shape', 'Shape', 'abstract', { methods: [{ visibility: '+', name: 'area', params: '', returns: 'double', isAbstract: true }] }),
        cls('named', 'Named', 'interface', { methods: [{ visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true }] }),
      ],
      relations: [],
    },
  };

  it('expects abstract on an abstract class, but not on an interface where every method is abstract', () => {
    const result = checkUmlBuilder(
      task,
      toUmlDiagram({
        classes: [
          { id: 'x', name: 'Shape', kind: 'abstract', x: 0, y: 0, fieldsText: '', methodsText: '+ area(): double' },
          { id: 'y', name: 'Named', kind: 'interface', x: 0, y: 0, fieldsText: '', methodsText: '+ name(): String' },
        ],
        relations: [],
      }),
    );
    expect(result.issues.map((i) => i.message)).toEqual(['Shape.area should look like abstract area(): double.']);
  });
});

describe('member lines', () => {
  it('reads fields and methods in UML style', () => {
    expect(parseMemberLine('- items: List<LineItem>')).toEqual({ kind: 'field', field: { visibility: '-', name: 'items', type: 'List<LineItem>' } });
    expect(parseMemberLine('+ static of(cents:long,currency: String): Money')).toEqual({
      kind: 'method',
      method: { visibility: '+', name: 'of', params: 'cents:long, currency: String', returns: 'Money', isStatic: true },
    });
  });

  it('treats a missing visibility symbol as package-private, as Java does', () => {
    expect(parseMemberLine('count: int')).toMatchObject({ kind: 'field', field: { visibility: '~' } });
  });

  it('reads constructors and abstract methods', () => {
    expect(parseMemberLine('+ Order(customer: Customer)')).toMatchObject({ kind: 'method', method: { name: 'Order', returns: '' } });
    expect(parseMemberLine('# abstract area(): double')).toMatchObject({ kind: 'method', method: { isAbstract: true, visibility: '#' } });
  });

  it('reports lines it cannot read, by line number', () => {
    expect(parseMembers('- id: long\n\nprivate String name;').errors).toEqual([{ line: 3, text: 'private String name;' }]);
  });
});

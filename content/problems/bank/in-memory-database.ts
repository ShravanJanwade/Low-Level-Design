import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'in-memory-database';
const EXT = `problems/${ID}`;

/** The database's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'builder',
      name: 'Query.Builder',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'table', type: 'String', isFinal: true },
        { visibility: '-', name: 'where', type: 'Filter' },
        { visibility: '-', name: 'orderBy', type: 'List<OrderBy>', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'where', params: 'filter: Filter', returns: 'Builder' },
        { visibility: '+', name: 'orderBy', params: 'column, order', returns: 'Builder', since: 1 },
        { visibility: '+', name: 'build', params: '', returns: 'Query' },
      ],
    },
    {
      id: 'query',
      name: 'Query',
      kind: 'class',
      x: 2,
      y: 31,
      fields: [
        { visibility: '-', name: 'table', type: 'String', isFinal: true },
        { visibility: '-', name: 'where', type: 'Filter', isFinal: true },
        { visibility: '-', name: 'orderBy', type: 'List<OrderBy>', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'from', params: 'table: String', returns: 'Builder', isStatic: true },
        { visibility: '+', name: 'table', params: '', returns: 'String' },
        { visibility: '+', name: 'where', params: '', returns: 'Filter' },
        { visibility: '+', name: 'orderBy', params: '', returns: 'List<OrderBy>', since: 1 },
      ],
    },
    {
      id: 'filter',
      name: 'Filter',
      kind: 'interface',
      x: 2,
      y: 66,
      fields: [],
      methods: [
        { visibility: '+', name: 'matches', params: 'row: Row', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other: Filter', returns: 'Filter' },
        { visibility: '+', name: 'or', params: 'other: Filter', returns: 'Filter' },
        { visibility: '+', name: 'not', params: '', returns: 'Filter' },
      ],
    },
    {
      id: 'equals',
      name: 'Equals',
      kind: 'record',
      x: 2,
      y: 92,
      fields: [
        { visibility: '-', name: 'column', type: 'String', isFinal: true },
        { visibility: '-', name: 'value', type: 'Object', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'matches', params: 'row: Row', returns: 'boolean' }],
    },
    {
      id: 'and',
      name: 'And',
      kind: 'record',
      x: 40,
      y: 92,
      fields: [
        { visibility: '-', name: 'left', type: 'Filter', isFinal: true },
        { visibility: '-', name: 'right', type: 'Filter', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'matches', params: 'row: Row', returns: 'boolean' }],
    },
    {
      id: 'db',
      name: 'Database',
      kind: 'class',
      x: 80,
      y: 2,
      fields: [
        { visibility: '-', name: 'tables', type: 'Map<String, Table>', isFinal: true },
        { visibility: '-', name: 'transaction', type: 'Transaction', since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'createTable', params: 'name, columns', returns: 'void' },
        { visibility: '+', name: 'createIndex', params: 'table, column', returns: 'void', since: 1 },
        { visibility: '+', name: 'insert', params: 'table, values', returns: 'void' },
        { visibility: '+', name: 'delete', params: 'table, where', returns: 'int', since: 2 },
        { visibility: '+', name: 'select', params: 'query: Query', returns: 'QueryResult' },
        { visibility: '+', name: 'begin', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'commit', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'rollback', params: '', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'table',
      name: 'Table',
      kind: 'class',
      x: 80,
      y: 46,
      fields: [
        { visibility: '-', name: 'schema', type: 'Schema', isFinal: true },
        { visibility: '-', name: 'rows', type: 'NavigableMap<Long, Row>', isFinal: true },
        { visibility: '-', name: 'indexes', type: 'Map<String, Index>', isFinal: true, since: 1 },
        { visibility: '-', name: 'nextRowId', type: 'long', since: 1 },
      ],
      methods: [
        { visibility: '~', name: 'insert', params: 'values', returns: 'long' },
        { visibility: '~', name: 'select', params: 'query: Query', returns: 'QueryResult' },
        { visibility: '~', name: 'createIndex', params: 'column: String', returns: 'void', since: 1 },
        { visibility: '~', name: 'remove', params: 'rowId: long', returns: 'Row', since: 2 },
        { visibility: '~', name: 'restore', params: 'rowId, row', returns: 'void', since: 2 },
        { visibility: '~', name: 'matchingRowIds', params: 'where: Filter', returns: 'List<Long>', since: 2 },
      ],
    },
    {
      id: 'row',
      name: 'Row',
      kind: 'record',
      x: 80,
      y: 92,
      fields: [{ visibility: '-', name: 'values', type: 'Map<String, Object>', isFinal: true }],
      methods: [{ visibility: '+', name: 'get', params: 'column: String', returns: 'Object' }],
    },
    {
      id: 'result',
      name: 'QueryResult',
      kind: 'record',
      x: 142,
      y: 2,
      fields: [
        { visibility: '-', name: 'rows', type: 'List<Row>', isFinal: true },
        { visibility: '-', name: 'rowsScanned', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'tx',
      name: 'Transaction',
      kind: 'class',
      x: 142,
      y: 24,
      fields: [{ visibility: '-', name: 'undoSteps', type: 'Deque<Runnable>', isFinal: true }],
      methods: [
        { visibility: '~', name: 'onRollback', params: 'undoStep: Runnable', returns: 'void' },
        { visibility: '~', name: 'rollback', params: '', returns: 'void' },
      ],
    },
    {
      id: 'schema',
      name: 'Schema',
      kind: 'class',
      x: 142,
      y: 50,
      fields: [
        { visibility: '-', name: 'table', type: 'String', isFinal: true },
        { visibility: '-', name: 'columns', type: 'Map<String, Column>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'checkedRow', params: 'values', returns: 'Row' },
        { visibility: '~', name: 'requireColumn', params: 'column: String', returns: 'void' },
      ],
    },
    {
      id: 'index',
      name: 'Index',
      kind: 'class',
      x: 142,
      y: 74,
      fields: [
        { visibility: '-', name: 'column', type: 'String', isFinal: true },
        { visibility: '-', name: 'rowIdsByValue', type: 'Map<Object, NavigableSet<Long>>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'add', params: 'rowId, row', returns: 'void' },
        { visibility: '~', name: 'remove', params: 'rowId, row', returns: 'void', since: 2 },
        { visibility: '~', name: 'rowIds', params: 'value: Object', returns: 'NavigableSet<Long>' },
      ],
    },
  ],
  relations: [
    { id: 'r-builds', from: 'builder', to: 'query', kind: 'dependency', label: 'builds' },
    { id: 'r-where', from: 'query', to: 'filter', kind: 'association', navigable: true, label: 'where', toMultiplicity: '1', field: 'where' },
    { id: 'r-select', from: 'db', to: 'query', kind: 'dependency', label: 'select' },
    { id: 'r-returns', from: 'db', to: 'result', kind: 'dependency', label: 'returns' },
    { id: 'r-tables', from: 'db', to: 'table', kind: 'composition', label: 'tables', toMultiplicity: '0..*', field: 'tables' },
    { id: 'r-schema', from: 'table', to: 'schema', kind: 'composition', toMultiplicity: '1', field: 'schema' },
    { id: 'r-rows', from: 'table', to: 'row', kind: 'composition', label: 'rows', toMultiplicity: '0..*', field: 'rows' },
    { id: 'r-indexes', from: 'table', to: 'index', kind: 'composition', label: 'indexes', toMultiplicity: '0..*', field: 'indexes' },
    { id: 'r-equals', from: 'equals', to: 'filter', kind: 'realization' },
    { id: 'r-and', from: 'and', to: 'filter', kind: 'realization' },
    { id: 'r-tx', from: 'db', to: 'tx', kind: 'association', navigable: true, label: 'transaction', toMultiplicity: '0..1', field: 'transaction' },
  ],
  stages: [
    {
      caption: 'Part 1: a database of tables, each with a schema that checks every row, read with immutable queries whose filters combine.',
      add: ['builder', 'query', 'filter', 'db', 'table', 'row', 'result', 'schema', 'r-builds', 'r-where', 'r-select', 'r-returns', 'r-tables', 'r-schema', 'r-rows'],
      focus: ['db', 'query'],
    },
    {
      caption: 'Part 2: each table gains indexes, and eq and and become records the table can look inside when it chooses an index.',
      add: ['index', 'equals', 'and', 'r-indexes', 'r-equals', 'r-and'],
      focus: ['index', 'table'],
    },
    {
      caption: 'Part 3: one new class. The open Transaction keeps an undo log, and Table learns to remove and restore rows by id.',
      add: ['tx', 'r-tx'],
      focus: ['tx', 'table'],
    },
  ],
};

/** An indexed select, as the final solution runs it. */
const selectSequence: SequenceSpec = {
  participants: [
    { id: 'demo', label: 'demo', kind: 'actor' },
    { id: 'db', label: 'db: Database' },
    { id: 'users', label: 'users: Table' },
    { id: 'index', label: 'cityIndex: Index' },
    { id: 'result', label: 'result: QueryResult' },
  ],
  messages: [
    {
      from: 'demo',
      to: 'db',
      label: 'select(query)',
      kind: 'sync',
      caption: 'The demo builds Query.from("users").where(eq("city", "Pune").and(gt("age", 40))) and hands it over. The database finds the users table by name.',
    },
    {
      from: 'db',
      to: 'users',
      label: 'select(query)',
      kind: 'sync',
      caption: 'The table checks each sort column against its schema first, then looks at the filter: an And whose left side is an Equals on city, which has an index.',
    },
    {
      from: 'users',
      to: 'index',
      label: 'rowIds("Pune")',
      kind: 'sync',
      caption: 'So the table asks the city index for the rows that hold Pune instead of reading all five rows.',
    },
    {
      from: 'index',
      to: 'users',
      label: '{1, 3}',
      kind: 'return',
      caption: 'The index answers with two row ids, Ana and Chen, in insertion order because each entry is a sorted set of ids.',
    },
    {
      from: 'users',
      to: 'result',
      label: 'new QueryResult([Chen], 2)',
      kind: 'create',
      caption: 'The table checks both candidates against the whole filter, so age > 40 keeps only Chen, sorts if the query asks, and records that it scanned 2 rows.',
    },
    { from: 'users', to: 'db', label: 'result', kind: 'return', caption: 'The table hands the result back to the database.' },
    {
      from: 'db',
      to: 'demo',
      label: '[Chen], 2 rows scanned',
      kind: 'return',
      caption: 'The demo prints the names and the scan count. Without the index, the same query returns Chen too, but scans 5 rows.',
    },
  ],
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: create tables with typed columns, insert rows, and select the rows that match a where clause.',
    brief: `Build the database in \`inmemorydatabase\`. \`Column\`, \`ColumnType\`, \`Row\`, \`QueryResult\` and the three exceptions are given, and the tests call:

- \`new Database()\`, then \`void createTable(String name, List<Column> columns)\`. Throw \`IllegalArgumentException\` for a name already taken, no columns, or a column listed twice.
- \`void insert(String table, Map<String, ?> values)\` stores one row. Every column needs a value of its type: \`ColumnType.accepts\` says INT holds \`Integer\` and TEXT holds \`String\`. A missing value or a wrong type throws \`InvalidRowException\`, a column the table lacks throws \`ColumnNotFoundException\`, and a refused row changes nothing. Store the values in the table's column order.
- \`QueryResult select(Query query)\` returns the matching rows in insertion order. \`rowsScanned\` is how many stored rows the query examined, which for now is every row in the table.
- \`Query.from("users").where(filter).build()\` builds an immutable query. \`where\` is optional, and calling it twice keeps only the rows that match both filters. Changing a builder after \`build()\` must not change the query it built.
- \`Filters.eq\`, \`Filters.gt\` and \`Filters.lt\` compare a column with a value, and \`Filter.and\`, \`or\` and \`not\` combine filters. Numbers compare by value and text alphabetically, and comparing values of different types throws \`IllegalArgumentException\`.

An unknown table throws \`TableNotFoundException\`. \`Row.get\` throws \`ColumnNotFoundException\` for a column the row lacks, so a filter on a missing column fails as soon as it reads a row.`,
    hints: [
      'Give each job its own class: a `Table` keeps its rows, something that knows the columns checks each insert, and `Database` only finds tables by name.',
      'A filter is one method from a row to a boolean, so `eq`, `gt` and `lt` can each return a lambda, and `and` is `row -> matches(row) && other.matches(row)`.',
      'Check a row before you store anything: unknown keys first, then each column in order for a missing value or a wrong type, copying values into a `LinkedHashMap` as you go. The builder keeps its filter in a field, and `build()` passes itself to a private `Query` constructor that copies what it needs.',
    ],
    solutionNotes:
      '`Database` maps names to tables, each `Table` keeps its rows in a list, and a small `Schema` class checks every insert against the columns before anything is stored. Filters are lambdas behind one interface, so `and`, `or` and `not` are one line each. `Query` has only final fields and a private constructor that copies the builder, which is the [[builder-pattern|Builder pattern]] in its simplest form.',
    openFirst: 'inmemorydatabase/service/Database.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: lookups by value are too slow on big tables, so callers can index a column, and queries can sort their results.',
    brief: `Two additions, and the part 1 rules still hold.

- \`void createIndex(String table, String column)\` indexes one column, starting with the rows already stored, and every later insert keeps it up to date. An unknown column throws \`ColumnNotFoundException\`, an unknown table \`TableNotFoundException\`, and indexing a column twice \`IllegalArgumentException\`.
- When a query's filter is an \`eq\` on an indexed column, or an \`and\` with such an \`eq\` on either side at any depth, \`select\` reads only that value's rows from the index. \`rowsScanned\` is then the number of rows the index returned, so with an index on city, \`eq("city", "Pune").and(gt("age", 40))\` scans 2 rows, not 5. Any other filter, including \`or\` and \`not\`, scans the whole table. When several sides could use an index, any one will do.
- An index changes the cost, never the answer: an indexed query returns the same rows, in the same order, as a [[full-table-scan|full table scan]].
- \`Query.Builder orderBy(String column, SortOrder order)\` sorts the result, and \`SortOrder\` is given. A later \`orderBy\` breaks ties left by the earlier ones, and rows that tie on every key keep their insertion order. A sort column the table lacks throws \`ColumnNotFoundException\`, even when the table is empty.`,
    hints: [
      'An index is a map from a value to the rows that hold it. Give each row a number when it is stored, a [[row-id|row id]], and let each index entry keep row ids in a sorted set, so its rows come out in insertion order.',
      'To use an index, the table must look inside the filter, and a lambda hides everything. Make `eq` return a record such as `Equals(column, value)` and `and` return `And(left, right)`; then `filter instanceof Equals eq` tells the table which column and value it has.',
      'Keep rows in a `TreeMap<Long, Row>` keyed by row id. Find the candidate ids (one index entry, or every key), keep the rows that pass the whole filter, then sort with a comparator chained from each `orderBy` key. `List.sort` is stable, so ties keep their order.',
    ],
    solutionNotes:
      'The table now numbers its rows and keeps them in a `TreeMap` by row id, and each `Index` maps a value to a sorted set of row ids, so a scan and an index lookup list rows in the same order. Only `Equals` and `And` became records, because only they are ever inspected: the table looks for an indexed eq, possibly inside an and, and still checks every candidate against the whole filter. Sorting chains one comparator per key on a [[stable-sort|stable sort]].',
    openFirst: 'inmemorydatabase/service/Database.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: callers can now delete rows, and group inserts and deletes into a transaction that commits or rolls back as one.',
    brief: `Four new methods on \`Database\`, and everything from parts 1 and 2 still holds.

- \`int delete(String table, Filter where)\` removes every matching row from the table and from every index, and returns how many it removed. It may read through an index, just as \`select\` does.
- \`void begin()\` opens a [[transaction]]. Only one can be open at a time, so a second \`begin\` throws \`IllegalStateException\`.
- \`void commit()\` keeps every change made since \`begin\`, and \`void rollback()\` undoes them all. Both close the transaction, and both throw \`IllegalStateException\` when none is open.
- Inside a transaction, reads see its own changes at once. A rollback removes the rows it inserted and puts the rows it deleted back in their old places, so a select returns exactly what it returned before \`begin\`, through every index too.
- Changes made outside a transaction are final. An insert that fails inside a transaction records nothing and leaves the transaction open.
- \`createTable\` and \`createIndex\` throw \`IllegalStateException\` while a transaction is open.

Keep \`begin\` cheap: it must not copy the tables.`,
    hints: [
      'Write changes straight into the tables and keep an [[undo-log|undo log]] beside them: for every change, a small action that reverses it. A rollback runs the log backward.',
      'A rolled-back insert removes its row id, and a rolled-back delete puts the row back under its old id. Because rows live in a `TreeMap` by id, the row returns to its old place, and adding it back to each index repairs the indexes too.',
      'Let `Table.insert` return the new row id, and give `Table` `remove(rowId)` and `restore(rowId, row)` methods that update every index. `Database` then records `() -> table.remove(rowId)` after an insert and `() -> table.restore(rowId, row)` for each deleted row, but only while a transaction is open.',
    ],
    solutionNotes:
      'Changes go straight into the tables, and the open `Transaction` keeps a stack of undo steps, one per inserted or deleted row. A rollback pops them newest first, so each step finds the table as it left it, and a restored row keeps its row id, so it returns to its old place in the table and in every index. `begin` costs nothing: no table is copied, and a commit simply drops the log.',
    openFirst: 'inmemorydatabase/service/Database.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 37,
  title: 'In-memory database',
  tier: 3,
  flagship: false,
  styles: ['MC', 'PM'],
  minutes: 90,
  prompt: 'Design an in-memory database. Callers create tables with typed columns, insert rows and query them with conditions.',
  askTheInterviewer: [
    {
      q: 'What column types do we need, and what happens when a value has the wrong type?',
      answer: 'Whole numbers and text for now. A row with a missing value or a value of the wrong type is refused.',
      importance: 'mustAsk',
      why: 'It fixes a `ColumnType` enum and the check every insert runs. "Refused" means a named exception and a table left exactly as it was.',
    },
    {
      q: 'Do callers send Structured Query Language (SQL) strings, or build queries with method calls?',
      answer: 'Method calls. Parsing SQL is out of scope.',
      importance: 'mustAsk',
      why: 'Without a parser, a query is an object built in code. That points to a builder for the query and small filter objects for its conditions.',
    },
    {
      q: 'Which conditions must a where clause support?',
      answer: 'Equals, greater than and less than on one column, combined with and, or and not.',
      importance: 'mustAsk',
      why: 'Conditions that combine are the [[specification-pattern|Specification pattern]]: each condition is an object with one yes-or-no method, and the combinators build bigger ones from smaller ones.',
    },
    {
      q: 'Must lookups by value stay fast on big tables?',
      answer: 'Yes. Callers will index the columns they search most, and a query must use an index when one applies.',
      importance: 'mustAsk',
      why: 'It makes the [[database-index|index]] a promised feature, and it means the table must decide, query by query, whether an index applies.',
    },
    {
      q: 'In what order do rows come back?',
      answer: 'In the order they were inserted, unless the query sorts them. Rows that tie on every sort key keep that order.',
      importance: 'useful',
      why: 'It makes results deterministic, which the tests rely on, and it means an index must hand back its rows in insertion order too.',
    },
    {
      q: 'Do we need transactions, and can they nest or run at the same time?',
      answer: 'Later, yes: begin, commit and rollback, one transaction at a time and no nesting.',
      importance: 'useful',
      why: 'One open transaction needs one [[undo-log|undo log]] and no isolation between sessions. Nesting or parallel transactions would each change the design.',
    },
    {
      q: 'Can rows be updated or deleted?',
      answer: 'Deleted, yes, once transactions arrive. Updates can wait.',
      importance: 'useful',
      why: 'A delete is what makes a rollback interesting: deleted rows must come back in their old places and in every index.',
    },
    {
      q: 'Can a column be left empty?',
      answer: 'No. Every column needs a value.',
      importance: 'useful',
      why: 'With no empty values, `Row.get` can treat a missing value as a missing column, and comparisons never meet a null.',
    },
    {
      q: 'Must the data survive a restart?',
      answer: 'No. Everything lives in memory.',
      importance: 'useful',
      why: 'Surviving a crash would need a [[write-ahead-log|write-ahead log]] on disk, which belongs to a different round.',
    },
    {
      q: 'Will several clients use the database at the same time?',
      answer: 'Not in this round. One caller at a time.',
      importance: 'useful',
      why: 'It keeps locks out of the three parts. The walkthrough still says what would be shared and how you would guard it.',
    },
    {
      q: 'Do queries join tables?',
      answer: 'No. Each query reads one table.',
      importance: 'useful',
      why: 'A join would need a second table in the query and a plan for combining rows. Ruling it out keeps `Query` to one table name.',
    },
    {
      q: 'Should the query methods copy the syntax of a particular database product?',
      answer: 'No. Pick names that read well.',
      importance: 'irrelevant',
      why: 'Callers build queries with method calls, so no product decides the shape of the classes.',
    },
    {
      q: 'Should results print as a table with borders?',
      answer: 'Printing is up to the caller.',
      importance: 'irrelevant',
      why: 'Formatting output is presentation. The database returns rows and stops there.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Create tables with named, typed columns, and refuse a row with a missing value, a wrong type or an unknown column.',
        'Select the rows that match a where clause built from eq, gt and lt, combined with and, or and not.',
        'Index a column so that an eq on it reads only the matching rows, and report how many rows each query scanned.',
        'Sort results by one or more columns, keeping insertion order for rows that tie on every key.',
        'Delete rows, and group inserts and deletes into one transaction that commits or rolls back as a whole.',
      ],
      nonFunctional: [
        'Extensible: a new kind of filter is one more class or lambda, and the table never changes for it.',
        'Predictable: results come back in a defined order, and an index changes how many rows are scanned, never which rows come back.',
        'In-memory storage for one caller at a time: begin copies nothing, and a rollback costs only as much as the transaction changed.',
      ],
      outOfScope: [
        'Parsing SQL strings: queries are built with method calls.',
        'Joins, updates, empty values and several clients at once.',
        'Surviving a restart, which would need a write-ahead log on disk.',
      ],
    },
    useCases: [
      'An app creates a users table with id, name, age and city columns, and inserts its rows.',
      'A screen lists the users in Pune who are older than 40, sorted by age.',
      'An admin indexes the city column, and city lookups stop reading the whole table.',
      "A batch job deletes one city's users and inserts replacements in one transaction, and rolls back when a step fails.",
    ],
    api: [
      {
        signature: 'void createTable(String name, List<Column> columns)',
        description: 'Creates an empty table. Throws IllegalArgumentException for a taken name, no columns or a repeated column, and IllegalStateException inside a transaction.',
      },
      {
        signature: 'void insert(String table, Map<String, ?> values)',
        description: 'Stores one row, in column order. Throws InvalidRowException for a missing value or a wrong type, ColumnNotFoundException for an unknown column and TableNotFoundException for an unknown table.',
      },
      {
        signature: 'QueryResult select(Query query)',
        description: "Returns the matching rows in the query's order and how many rows it scanned, reading through an index when the filter allows it.",
      },
      {
        signature: 'static Query.Builder from(String table)',
        description: 'Starts a query on one table. where, orderBy and build() finish it, and the built Query never changes.',
      },
      {
        signature: 'void createIndex(String table, String column)',
        description: 'Indexes one column from the rows already stored. Throws ColumnNotFoundException, TableNotFoundException, or IllegalArgumentException for a column already indexed.',
      },
      {
        signature: 'int delete(String table, Filter where)',
        description: 'Removes the matching rows from the table and its indexes, and returns how many it removed.',
      },
      {
        signature: 'void begin(), void commit(), void rollback()',
        description: 'Open, keep or undo one transaction at a time. A second begin, or a commit or rollback with none open, throws IllegalStateException.',
      },
    ],
    entities: [
      { name: 'Database', why: 'The class callers use. It finds tables by name and owns the one open transaction.' },
      { name: 'Table', why: 'Stores rows by row id, keeps its indexes in step, and decides per query whether an index applies.' },
      { name: 'Schema', why: "A table's columns in order, and the check that turns a map of values into a valid row." },
      { name: 'Index', why: 'Maps each value of one column to the ids of the rows that hold it, oldest first.' },
      { name: 'Transaction', why: 'The undo log of the open transaction: one step per change, run newest first.' },
      { name: 'Query', why: 'An immutable select statement: the table, the filter and the sort keys.' },
      { name: 'Query.Builder', why: 'Collects the optional parts of a query step by step, then builds it.' },
      { name: 'Filter', why: 'The specification interface: one yes-or-no method, plus and, or and not.' },
      { name: 'Equals', why: 'The eq filter as a record, so the table can read its column and value and use an index.' },
      { name: 'Row', why: 'An immutable map from column to value, in column order.' },
      { name: 'QueryResult', why: 'The rows a select found, and how many rows it read to find them.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Builder',
        why: '`Query.from("users").where(...).orderBy(...).build()` names each optional part of a query and hands back an immutable `Query`. A new optional part, such as a limit, is one more builder method, and no existing caller changes.',
      },
      {
        pattern: 'Specification',
        why: 'Each condition is an object with one yes-or-no method, `matches(Row)`, and `and`, `or` and `not` combine conditions into bigger ones. The table never knows which conditions exist: it asks each candidate row.',
      },
      {
        pattern: 'Value Object',
        why: '`Row`, `Column`, `QueryResult` and the filter records are immutable [[record|records]], so a result can be handed out without copying, and a rolled-back row is the very object that was deleted.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'One database per program is a habit, not a rule: each test builds its own, and the demo creates one in `main`. A static instance would leak rows from one test into the next.',
      },
      {
        pattern: 'Interpreter',
        why: 'Filters already form a small tree of objects that evaluates itself, which is close to the [[interpreter-pattern|Interpreter pattern]]. The full pattern adds a grammar and a parser for query strings, and the interviewer ruled out parsing.',
      },
      {
        pattern: 'Memento',
        why: 'A rollback could restore a [[snapshot]] of every table taken at begin, but then opening a transaction copies the whole database. The undo log costs only what the transaction changes.',
      },
      {
        pattern: 'Command',
        why: 'The undo log keeps one `Runnable` per change rather than command objects with execute and undo. Nothing redoes or replays a change, so a lambda that reverses it is enough.',
      },
    ],
    sequence: selectSequence,
    solution,
    solutionNotes: {
      'inmemorydatabase/service/Table.java:24': 'Rows live in a TreeMap keyed by row id. Ids only grow, so the map lists rows in insertion order, and a row restored by a rollback lands back in its old place.',
      'inmemorydatabase/service/Table.java:66': 'Sort columns are checked against the schema before any row is read, so a typo fails even on an empty table.',
      'inmemorydatabase/service/Table.java:73': 'rowsScanned counts the candidates, not the matches: one index entry when an index applies, otherwise the whole table.',
      'inmemorydatabase/service/Table.java:101': 'The candidate ids are copied, so a delete can remove rows from this very index entry while it walks the list.',
      'inmemorydatabase/service/Table.java:108': 'The [[query-planner|planner]]. Pattern matching with instanceof finds an eq on an indexed column, and an and passes the search to both sides, because every row an and keeps must pass that eq too.',
      'inmemorydatabase/service/Table.java:119': 'A comparator that calls every pair equal, refined by each sort key in turn. List.sort is stable, so rows that tie on every key keep their insertion order.',
      'inmemorydatabase/service/Database.java:40': 'The undo step is recorded only after the insert succeeds, so a refused row leaves nothing to undo.',
      'inmemorydatabase/service/Database.java:49': 'Each deleted row is captured with its id, so its undo step can put it back exactly where it was.',
      'inmemorydatabase/service/Transaction.java:19': 'Undo steps run newest first, so each finds the tables as the next step left them: a row inserted and then deleted is restored, then removed.',
      'inmemorydatabase/service/Index.java:21': 'A sorted set of row ids per value, so an index lookup lists rows in the same order as a full scan.',
      'inmemorydatabase/service/Schema.java:31': 'Unknown columns are refused before anything else, and the values are copied in column order, so every stored row lists them the same way.',
      'inmemorydatabase/query/Query.java:16': "The builder's list is copied into an unmodifiable one, so a builder changed after build() cannot reach a built query.",
      'inmemorydatabase/query/Filter.java:13': 'and returns an And record, not a lambda, because the planner needs to look inside it. or and not stay lambdas, since nothing inspects them.',
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What would be shared.** Nothing is shared in this round, because the interviewer promised one caller at a time. With several clients, every table's row map and indexes, the row id counters and the one open transaction would be [[shared-mutable-state|shared mutable state]]. An insert is a [[check-then-act]] across the schema check, the row map and every index, and a select reads the same structures while they change.

**How to guard it.** The simplest correct design is one \`ReentrantReadWriteLock\` for the whole database. Selects outside a transaction take the read lock and run in parallel, while inserts, deletes and \`createIndex\` take the write lock. A transaction takes the write lock in \`begin\` and keeps it until \`commit\` or \`rollback\`, the strictest form of [[two-phase-locking|two-phase locking]], so no other client sees its uncommitted rows and there are no [[dirty-read|dirty reads]].

**Why that granularity.** One lock per database keeps the undo log simple and makes a rollback safe, because nothing else changed the tables meanwhile. A lock per table would let transactions on different tables run together, but a transaction that touches two tables would then take both locks in a fixed [[lock-ordering|order]] to avoid a deadlock.

**When to go further.** Real databases let readers carry on during a writer's transaction with multiversion concurrency control, where each row keeps older versions for readers that started earlier. That is far more code, and worth it only when measurements show readers waiting.`,
    edgeCases: [
      'A row with a value of the wrong type, such as age "forty": InvalidRowException, and the table is unchanged.',
      'A filter on a column the table lacks: ColumnNotFoundException as soon as a row is read, so on an empty table it simply returns nothing.',
      'A sort column the table lacks: ColumnNotFoundException before any row is read, even on an empty table.',
      'An indexed eq on a value no row holds: no rows, and 0 rows scanned.',
      'An or or a not around an indexed eq: a full scan, because rows outside the index entry can still match.',
      'Comparing a number column with text: IllegalArgumentException, rather than a silent false.',
      'A row inserted and then deleted in one transaction: a rollback restores it, then removes it, so it is gone.',
      'A second begin, or a commit or rollback with no transaction open: IllegalStateException, and nothing changes.',
    ],
    testsExplained: [
      {
        test: 'an and with an indexed eq on either side reads through the index',
        proves: 'The planner finds an indexed eq on either side of an and. Scanning 2 rows while returning 1 shows that every candidate is still checked against the whole filter.',
      },
      {
        test: 'an indexed query returns the same rows in the same order as a full scan',
        proves: 'An index changes only the cost. Index entries that keep row ids sorted make this pass, where a hash set of rows would shuffle them.',
      },
      {
        test: 'or and not cannot use an index, so they scan every row',
        proves: 'The planner refuses shapes where rows outside the index entry could match, which keeps the answers right.',
      },
      {
        test: 'a rollback puts deleted rows back in their places',
        proves: 'Restored rows keep their row ids, so they return to their old positions instead of the end of the table.',
      },
      {
        test: 'a rollback puts deleted rows back into every index',
        proves: 'Undo steps go through the same table methods as inserts and deletes, so the indexes stay in step with the rows.',
      },
      {
        test: 'a row inserted and then deleted in one transaction is gone after a rollback',
        proves: 'The undo log runs newest first. Undoing oldest first would remove the row and then restore it.',
      },
      {
        test: 'changing a builder after build() leaves the built query unchanged',
        proves: 'build() copies what the builder holds, so a built Query is a value that never changes.',
      },
      {
        test: 'Query keeps every field private and final, so a built query never changes',
        proves: 'A reflection check that nothing outside can change a built query, whatever happens to its builder.',
      },
      {
        test: 'a failed insert inside a transaction records nothing and leaves the transaction open',
        proves: 'The undo step is recorded only after a successful insert, so the rollback has nothing extra to undo and still works.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a column must be unique, like a primary key?',
        change:
          'Add `createUniqueIndex`. An `Index` built with a unique flag refuses a value it already holds, and `Table.insert` asks every index before it stores the row, so a refused row changes nothing; building a unique index over rows that already repeat a value fails the same way. This is how a [[primary-key|primary key]] works. A rolled-back delete never conflicts, because undo steps run newest first, so any later insert of the same value is undone before the row comes back.',
        before: pickFiles(solution, ['Index.java', 'Table.java', 'Database.java']),
        after: unitFiles(`${EXT}/ext-unique-index`, { only: ['DuplicateKeyException.java', 'Index.java', 'Table.java', 'Database.java'] }),
      },
      {
        whatIf: 'What if a screen needs only the top few rows, such as the two oldest users?',
        change:
          'Add one optional step to the builder: `limit(int maxRows)` checks its argument and records it, and `Query` exposes it as an `OptionalInt`. The table cuts the sorted matches to the limit, so a limit always applies after sorting. No existing query calls `limit`, so none of them changes, which is exactly what a builder buys you.',
        before: pickFiles(solution, ['Query.java', 'Table.java']),
        after: unitFiles(`${EXT}/ext-limit`, { only: ['Query.java', 'Table.java'] }),
      },
    ],
    complexity: [
      { operation: 'insert into a table of n rows with i indexes', time: 'O(c + (i + 1) log n): check c columns, then one tree insert for the row and one per index', space: 'O(c) for the row' },
      { operation: 'select with a full table scan', time: 'O(n + m log m): test all n rows, then sort the m matches', space: 'O(n) for the candidate ids' },
      { operation: 'select through an index', time: 'O(k + m log m), where k rows hold the value', space: 'O(k)' },
      { operation: 'rollback of u changes', time: 'O(u (i + 1) log n)', space: 'O(1) beyond the undo log' },
      { operation: 'begin and commit', time: 'O(1)', space: 'O(1)' },
    ],
    mistakes: [
      'Making `eq` and `and` lambdas and then trying to use an index. A lambda hides its column and value, so the table cannot tell that an index applies.',
      'Index entries that hold a hash set of rows. Results then come back in one order with the index and another without it.',
      'Reading an `or` or a `not` through an index. Rows outside the index entry can match those, so the query silently loses rows.',
      'Copying every table in `begin` and swapping the copy back on rollback. It works, but a transaction that changes one row pays for the whole database.',
      'Appending deleted rows again on rollback. They come back at the end of the table, so a select returns the same rows in a different order.',
      'Undoing a row in the table but not in its indexes, so a later indexed query reads a row that no longer exists.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Tables, typed inserts and where clauses work, with named exceptions for bad rows and unknown tables.',
          'Filters combine with and, or and not, and queries are built with a builder rather than a long constructor.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Indexes are kept up to date on every insert and used only when the filter allows it, with rowsScanned to prove it.',
          'A rollback uses an undo log and restores deleted rows in place, indexes included.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why an index must never change the answer, and why or and not cannot use one.',
          'Talks through picking the more selective of two indexes, unique indexes for primary keys, and the locking a second client would need.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two clients use the database at once, and one of them is inside a transaction. What do you change?',
      a: 'Add one `ReentrantReadWriteLock`. Plain selects take the read lock, writes take the write lock, and a transaction takes the write lock in `begin` and releases it in `commit` or `rollback`, so nobody sees its uncommitted rows. A lock per table would allow more parallel work, but a transaction that touches two tables would then need both locks in a fixed order.',
    },
    {
      q: 'How would you make a range query, such as age between 30 and 40, use an index?',
      a: 'Use a sorted index: a `TreeMap` from value to row ids, where `subMap(30, true, 40, true)` returns just the entries in range. The planner must then recognize greater-than and less-than filters too, so `gt` and `lt` become records it can inspect, just as `eq` became `Equals`.',
    },
    {
      q: 'Both sides of an and could use an index. Which one should the table pick?',
      a: 'The one whose entry holds fewer rows, which real planners call the more [[selectivity|selective]] condition. Each index can report the size of an entry in constant time, so the table can compare the two before it reads a single row.',
    },
    {
      q: 'How would you add a primary key?',
      a: 'With a unique index: an index that refuses a value it already holds, checked before the row is stored, so a refused insert changes nothing. The first extension shows it in about ten lines.',
    },
    {
      q: 'How would you make the data survive a restart?',
      a: 'Append each committed change to a [[write-ahead-log|write-ahead log]] before applying it, and replay the log at startup. A snapshot of the tables now and then keeps the replay short.',
    },
    {
      q: 'Why not parse query strings instead of using a builder?',
      a: 'Parsing needs a grammar, a tokenizer and clear errors for bad input, which is the Interpreter pattern and a round of its own. A parser would produce the same `Query` and filter objects, so the tables would not change.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Typed inserts, filters, sorting, indexes and transactions behave as the parts describe, including insertion order for ties and refused rows that change nothing.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'responsibilities', item: '`Database` finds tables and owns the transaction, `Table` stores rows and plans queries, `Schema` checks rows, `Index` looks up values and `Transaction` keeps the undo log.', weight: 15, lessonId: 'responsibilities' },
    { area: 'patterns', item: 'Queries are built with a builder, and their conditions are specifications that combine with and, or and not.', weight: 10, lessonId: 'specification-interpreter' },
    { area: 'extensibility', item: 'A new filter is a new class or lambda; only the filters the planner inspects are records, and the table never changes for a new condition.', weight: 10, lessonId: 'encapsulate-what-varies' },
    { area: 'validation', item: 'Bad rows, unknown tables and columns, and misused transactions fail fast with named exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Rows, queries and results are immutable, and a builder changed after build() cannot reach a built query.', weight: 10, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests prove that an index is used by counting rows scanned, and that a rollback restores rows in place.', weight: 10, lessonId: 'testing-design' },
    { area: 'time', item: 'Parts 1 and 2 work before transactions start, and the code compiles after every part.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;

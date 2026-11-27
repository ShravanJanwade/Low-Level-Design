package inmemorydatabase.service;

import inmemorydatabase.model.Column;
import inmemorydatabase.model.Row;
import inmemorydatabase.query.And;
import inmemorydatabase.query.Equals;
import inmemorydatabase.query.Filter;
import inmemorydatabase.query.OrderBy;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.Optional;
import java.util.TreeMap;

/** One table: its schema, its rows in insertion order by row id, and indexes on chosen columns. */
final class Table {
    private final String name;
    private final Schema schema;
    private final NavigableMap<Long, Row> rows = new TreeMap<>();
    private final Map<String, Index> indexes = new HashMap<>();
    private long nextRowId = 1;

    Table(String name, List<Column> columns) {
        this.name = name;
        this.schema = new Schema(name, columns);
    }

    /** Checks the values against the schema and the unique indexes, stores the row, and returns its id. */
    long insert(Map<String, ?> values) {
        Row row = schema.checkedRow(values);
        indexes.values().forEach(index -> index.checkUnique(row));
        long rowId = nextRowId++;
        store(rowId, row);
        return rowId;
    }

    /** Removes one row from the table and from every index, and returns it. */
    Row remove(long rowId) {
        Row row = rows.remove(rowId);
        indexes.values().forEach(index -> index.remove(rowId, row));
        return row;
    }

    /** Puts a removed row back under its old id, so it returns to its old place in every scan. */
    void restore(long rowId, Row row) {
        store(rowId, row);
    }

    /** Indexes one column, starting with the rows already stored; a unique index refuses duplicates. */
    void createIndex(String column, boolean unique) {
        schema.requireColumn(column);
        if (indexes.containsKey(column)) {
            throw new IllegalArgumentException(name + "." + column + " is already indexed");
        }
        Index index = new Index(column, unique);
        rows.forEach((rowId, row) -> {
            index.checkUnique(row);
            index.add(rowId, row);
        });
        indexes.put(column, index);
    }

    /** The matching rows in the query's order, read through an index when the filter allows it. */
    QueryResult select(Query query) {
        query.orderBy().forEach(key -> schema.requireColumn(key.column()));
        List<Long> candidates = candidateIds(query.where());
        List<Row> matches = new ArrayList<>();
        for (long rowId : matching(candidates, query.where())) {
            matches.add(rows.get(rowId));
        }
        matches.sort(rowOrder(query.orderBy()));
        return new QueryResult(matches, candidates.size());
    }

    /** The ids of the rows that match a filter, oldest first, read through an index when it can. */
    List<Long> matchingRowIds(Filter where) {
        return matching(candidateIds(where), where);
    }

    private List<Long> matching(List<Long> candidates, Filter where) {
        List<Long> matches = new ArrayList<>();
        for (long rowId : candidates) {
            if (where.matches(rows.get(rowId))) {
                matches.add(rowId);
            }
        }
        return matches;
    }

    private void store(long rowId, Row row) {
        rows.put(rowId, row);
        indexes.values().forEach(index -> index.add(rowId, row));
    }

    /** The rows a filter can match: one index entry for an indexed eq, otherwise every row. */
    private List<Long> candidateIds(Filter where) {
        Optional<Equals> indexed = indexedEquals(where);
        if (indexed.isPresent()) {
            Equals eq = indexed.get();
            return List.copyOf(indexes.get(eq.column()).rowIds(eq.value()));
        }
        return List.copyOf(rows.keySet());
    }

    /** An eq on an indexed column, alone or on either side of an and, at any depth. */
    private Optional<Equals> indexedEquals(Filter filter) {
        if (filter instanceof Equals eq && indexes.containsKey(eq.column())) {
            return Optional.of(eq);
        }
        if (filter instanceof And and) {
            return indexedEquals(and.left()).or(() -> indexedEquals(and.right()));
        }
        return Optional.empty();
    }

    /** Sorts by each key in turn; List.sort is stable, so full ties keep their insertion order. */
    private static Comparator<Row> rowOrder(List<OrderBy> orderBy) {
        Comparator<Row> order = (a, b) -> 0;
        for (OrderBy key : orderBy) {
            order = order.thenComparing(key.comparator());
        }
        return order;
    }
}

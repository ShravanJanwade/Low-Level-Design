package inmemorydatabase.service;

import inmemorydatabase.exception.DuplicateKeyException;
import inmemorydatabase.model.Row;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.NavigableSet;
import java.util.TreeSet;

/** A hash index on one column: each value maps to the ids of the rows that hold it, oldest first. */
final class Index {
    private final String column;
    private final boolean unique;
    private final Map<Object, NavigableSet<Long>> rowIdsByValue = new HashMap<>();

    Index(String column, boolean unique) {
        this.column = column;
        this.unique = unique;
    }

    /** Throws DuplicateKeyException when this index is unique and a row already holds the value. */
    void checkUnique(Row row) {
        Object value = row.get(column);
        if (unique && rowIdsByValue.containsKey(value)) {
            throw new DuplicateKeyException(column, value);
        }
    }

    /** Records that the row with this id holds its value of the indexed column. */
    void add(long rowId, Row row) {
        rowIdsByValue.computeIfAbsent(row.get(column), value -> new TreeSet<>()).add(rowId);
    }

    /** Forgets the row with this id, dropping its value's entry once no row holds the value. */
    void remove(long rowId, Row row) {
        Object value = row.get(column);
        NavigableSet<Long> rowIds = rowIdsByValue.get(value);
        rowIds.remove(rowId);
        if (rowIds.isEmpty()) {
            rowIdsByValue.remove(value);
        }
    }

    /** The ids of the rows whose indexed column holds this value, in insertion order. */
    NavigableSet<Long> rowIds(Object value) {
        return rowIdsByValue.getOrDefault(value, Collections.emptyNavigableSet());
    }
}

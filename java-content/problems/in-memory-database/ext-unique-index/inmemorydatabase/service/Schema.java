package inmemorydatabase.service;

import inmemorydatabase.exception.ColumnNotFoundException;
import inmemorydatabase.exception.InvalidRowException;
import inmemorydatabase.model.Column;
import inmemorydatabase.model.Row;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** A table's columns, in order, and the check that a set of values fits them as a row. */
final class Schema {
    private final String table;
    private final Map<String, Column> columns = new LinkedHashMap<>();

    Schema(String table, List<Column> columns) {
        this.table = Objects.requireNonNull(table, "table");
        if (Objects.requireNonNull(columns, "columns").isEmpty()) {
            throw new IllegalArgumentException("Table " + table + " needs at least one column");
        }
        for (Column column : columns) {
            if (this.columns.putIfAbsent(column.name(), column) != null) {
                throw new IllegalArgumentException("Table " + table + " lists column " + column.name() + " twice");
            }
        }
    }

    /** A row with a value of the right type for every column, in column order, or an exception. */
    Row checkedRow(Map<String, ?> values) {
        Objects.requireNonNull(values, "values").keySet().forEach(this::requireColumn);
        Map<String, Object> ordered = new LinkedHashMap<>();
        for (Column column : columns.values()) {
            Object value = values.get(column.name());
            if (value == null) {
                throw new InvalidRowException(table + "." + column.name() + " needs a value");
            }
            if (!column.type().accepts(value)) {
                throw new InvalidRowException(table + "." + column.name() + " holds " + column.type() + ", not " + value);
            }
            ordered.put(column.name(), value);
        }
        return new Row(ordered);
    }

    /** Throws ColumnNotFoundException unless the table has this column. */
    void requireColumn(String column) {
        if (!columns.containsKey(column)) {
            throw new ColumnNotFoundException(column);
        }
    }
}

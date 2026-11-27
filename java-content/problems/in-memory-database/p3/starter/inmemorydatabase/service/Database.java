package inmemorydatabase.service;

import inmemorydatabase.exception.TableNotFoundException;
import inmemorydatabase.model.Column;
import inmemorydatabase.query.Filter;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** An in-memory database: named tables with typed columns and indexes, read with queries and filters. */
public final class Database {
    private final Map<String, Table> tables = new HashMap<>();

    /** Creates an empty table with these columns, in this order. */
    public void createTable(String name, List<Column> columns) {
        Objects.requireNonNull(name, "name");
        if (tables.containsKey(name)) {
            throw new IllegalArgumentException("Table " + name + " already exists");
        }
        tables.put(name, new Table(name, columns));
    }

    /** Indexes one column, so an eq on it reads only the rows that hold the value. */
    public void createIndex(String table, String column) {
        Objects.requireNonNull(column, "column");
        table(table).createIndex(column);
    }

    /** Stores one row, which must give every column a value of the column's type. */
    public void insert(String table, Map<String, ?> values) {
        table(table).insert(values);
    }

    /** The rows of the query's table that match its filter, in the query's order. */
    public QueryResult select(Query query) {
        Objects.requireNonNull(query, "query");
        return table(query.table()).select(query);
    }

    /** Part 3: removes every row that matches the filter and returns how many it removed. */
    public int delete(String table, Filter where) {
        throw new UnsupportedOperationException("Part 3: remove the matching rows from the table and its indexes");
    }

    /** Part 3: opens a transaction; only one can be open at a time. */
    public void begin() {
        throw new UnsupportedOperationException("Part 3: open a transaction");
    }

    /** Part 3: keeps every change made since begin and closes the transaction. */
    public void commit() {
        throw new UnsupportedOperationException("Part 3: keep the changes and close the transaction");
    }

    /** Part 3: undoes every change made since begin and closes the transaction. */
    public void rollback() {
        throw new UnsupportedOperationException("Part 3: undo the changes, newest first, and close the transaction");
    }

    private Table table(String name) {
        Table table = tables.get(Objects.requireNonNull(name, "table"));
        if (table == null) {
            throw new TableNotFoundException(name);
        }
        return table;
    }
}

package inmemorydatabase.service;

import inmemorydatabase.exception.TableNotFoundException;
import inmemorydatabase.model.Column;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** An in-memory database: named tables with typed columns, read with queries and filters. */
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

    /** Part 2: indexes one column, so an eq on it reads only the rows that hold the value. */
    public void createIndex(String table, String column) {
        throw new UnsupportedOperationException("Part 2: build an index on this column from the rows already stored");
    }

    /** Stores one row, which must give every column a value of the column's type. */
    public void insert(String table, Map<String, ?> values) {
        table(table).insert(values);
    }

    /** The rows of the query's table that match its filter, in insertion order. */
    public QueryResult select(Query query) {
        Objects.requireNonNull(query, "query");
        return table(query.table()).select(query);
    }

    private Table table(String name) {
        Table table = tables.get(Objects.requireNonNull(name, "table"));
        if (table == null) {
            throw new TableNotFoundException(name);
        }
        return table;
    }
}

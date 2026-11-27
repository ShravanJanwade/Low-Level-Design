package inmemorydatabase.service;

import inmemorydatabase.model.Column;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.List;
import java.util.Map;

/** An in-memory database: named tables with typed columns, read with queries and filters. */
public final class Database {

    /** Creates an empty table with these columns, in this order. */
    public void createTable(String name, List<Column> columns) {
        throw new UnsupportedOperationException("Part 1: create an empty table with these columns");
    }

    /** Stores one row, which must give every column a value of the column's type. */
    public void insert(String table, Map<String, ?> values) {
        throw new UnsupportedOperationException("Part 1: check the row against the columns and store it");
    }

    /** The rows of the query's table that match its filter, in insertion order. */
    public QueryResult select(Query query) {
        throw new UnsupportedOperationException("Part 1: scan the table and keep the rows that match");
    }
}

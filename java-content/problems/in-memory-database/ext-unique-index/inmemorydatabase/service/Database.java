package inmemorydatabase.service;

import inmemorydatabase.exception.TableNotFoundException;
import inmemorydatabase.model.Column;
import inmemorydatabase.model.Row;
import inmemorydatabase.query.Filter;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** An in-memory database: typed tables with indexes, queries with filters, one transaction at a time. */
public final class Database {
    private final Map<String, Table> tables = new HashMap<>();
    private Transaction transaction; // the open transaction, or null when none is open

    /** Creates an empty table with these columns, in this order. Not allowed inside a transaction. */
    public void createTable(String name, List<Column> columns) {
        Objects.requireNonNull(name, "name");
        requireNoTransaction("createTable");
        if (tables.containsKey(name)) {
            throw new IllegalArgumentException("Table " + name + " already exists");
        }
        tables.put(name, new Table(name, columns));
    }

    /** Indexes one column, so an eq on it reads only the rows that hold the value. */
    public void createIndex(String table, String column) {
        Objects.requireNonNull(column, "column");
        requireNoTransaction("createIndex");
        table(table).createIndex(column, false);
    }

    /** Indexes one column and refuses any row whose value another row already holds, like a primary key. */
    public void createUniqueIndex(String table, String column) {
        Objects.requireNonNull(column, "column");
        requireNoTransaction("createUniqueIndex");
        table(table).createIndex(column, true);
    }

    /** Stores one row, which must give every column a value of the column's type. */
    public void insert(String table, Map<String, ?> values) {
        Table target = table(table);
        long rowId = target.insert(values);
        remember(() -> target.remove(rowId));
    }

    /** Removes every row that matches the filter and returns how many it removed. */
    public int delete(String table, Filter where) {
        Table target = table(table);
        List<Long> rowIds = target.matchingRowIds(Objects.requireNonNull(where, "where"));
        for (long rowId : rowIds) {
            Row row = target.remove(rowId);
            remember(() -> target.restore(rowId, row));
        }
        return rowIds.size();
    }

    /** The rows of the query's table that match its filter, in the query's order. */
    public QueryResult select(Query query) {
        Objects.requireNonNull(query, "query");
        return table(query.table()).select(query);
    }

    /** Opens a transaction; only one can be open at a time. */
    public void begin() {
        if (transaction != null) {
            throw new IllegalStateException("A transaction is already open: commit or roll it back first");
        }
        transaction = new Transaction();
    }

    /** Keeps every change made since begin and closes the transaction. */
    public void commit() {
        requireTransaction("commit");
        transaction = null;
    }

    /** Undoes every change made since begin, newest first, and closes the transaction. */
    public void rollback() {
        requireTransaction("rollback");
        transaction.rollback();
        transaction = null;
    }

    /** Inside a transaction, records how to undo the change just made; outside one, changes are final. */
    private void remember(Runnable undoStep) {
        if (transaction != null) {
            transaction.onRollback(undoStep);
        }
    }

    private void requireTransaction(String action) {
        if (transaction == null) {
            throw new IllegalStateException("No transaction is open to " + action);
        }
    }

    private void requireNoTransaction(String action) {
        if (transaction != null) {
            throw new IllegalStateException(action + " is not allowed inside a transaction");
        }
    }

    private Table table(String name) {
        Table table = tables.get(Objects.requireNonNull(name, "table"));
        if (table == null) {
            throw new TableNotFoundException(name);
        }
        return table;
    }
}

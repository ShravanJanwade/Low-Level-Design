package inmemorydatabase.exception;

/** Thrown when a statement names a table the database does not have. */
public final class TableNotFoundException extends RuntimeException {
    public TableNotFoundException(String table) {
        super("No table named " + table);
    }
}

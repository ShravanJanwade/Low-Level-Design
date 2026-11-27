package inmemorydatabase.exception;

/** Thrown when a row, a filter or a statement names a column that the table does not have. */
public final class ColumnNotFoundException extends RuntimeException {
    public ColumnNotFoundException(String column) {
        super("No column named " + column);
    }
}

package connectionpool.db;

/** A connection to the database: run queries, check that it still works, and close it when done. */
public interface Connection extends AutoCloseable {
    /** Runs one statement and returns the database's answer. */
    String query(String sql);

    /** True while the connection can still reach the database. */
    boolean isValid();

    /** Ends this use of the connection. Closing twice does nothing. */
    @Override
    void close();
}

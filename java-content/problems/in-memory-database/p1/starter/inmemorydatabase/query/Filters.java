package inmemorydatabase.query;

/** Builds the filters a where clause uses: a column compared with a value. */
public final class Filters {
    private Filters() {}

    /** Rows whose column equals the value. */
    public static Filter eq(String column, Object value) {
        throw new UnsupportedOperationException("Part 1: keep the rows whose column equals the value");
    }

    /** Rows whose column is greater than the value: a larger number, or later text in A to Z order. */
    public static Filter gt(String column, Object value) {
        throw new UnsupportedOperationException("Part 1: keep the rows whose column is greater than the value");
    }

    /** Rows whose column is less than the value: a smaller number, or earlier text in A to Z order. */
    public static Filter lt(String column, Object value) {
        throw new UnsupportedOperationException("Part 1: keep the rows whose column is less than the value");
    }
}

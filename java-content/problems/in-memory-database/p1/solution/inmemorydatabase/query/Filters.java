package inmemorydatabase.query;

import java.util.Objects;

/** Builds the filters a where clause uses: a column compared with a value. */
public final class Filters {
    private Filters() {}

    /** Rows whose column equals the value. */
    public static Filter eq(String column, Object value) {
        requireArguments(column, value);
        return row -> row.get(column).equals(value);
    }

    /** Rows whose column is greater than the value: a larger number, or later text in A to Z order. */
    public static Filter gt(String column, Object value) {
        requireArguments(column, value);
        return row -> compare(row.get(column), value) > 0;
    }

    /** Rows whose column is less than the value: a smaller number, or earlier text in A to Z order. */
    public static Filter lt(String column, Object value) {
        requireArguments(column, value);
        return row -> compare(row.get(column), value) < 0;
    }

    /** The filter of a query with no where clause: every row passes. */
    static Filter all() {
        return row -> true;
    }

    /** Numbers compare by value and text alphabetically; values of different types never compare. */
    static int compare(Object left, Object right) {
        if (left instanceof Integer a && right instanceof Integer b) {
            return Integer.compare(a, b);
        }
        if (left instanceof String a && right instanceof String b) {
            return a.compareTo(b);
        }
        throw new IllegalArgumentException("Cannot compare " + left + " with " + right);
    }

    private static void requireArguments(String column, Object value) {
        Objects.requireNonNull(column, "column");
        Objects.requireNonNull(value, "value");
    }
}

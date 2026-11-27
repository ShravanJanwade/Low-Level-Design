package inmemorydatabase.query;

import inmemorydatabase.model.Row;

/** A condition a row either matches or not. Filters combine with and, or and not. */
public interface Filter {
    /** Whether the row passes this filter. */
    boolean matches(Row row);

    /** A filter that keeps the rows passing both this filter and the other one. */
    default Filter and(Filter other) {
        throw new UnsupportedOperationException("Part 1: keep the rows that pass both filters");
    }

    /** A filter that keeps the rows passing this filter, the other one, or both. */
    default Filter or(Filter other) {
        throw new UnsupportedOperationException("Part 1: keep the rows that pass either filter");
    }

    /** A filter that keeps exactly the rows this filter rejects. */
    default Filter not() {
        throw new UnsupportedOperationException("Part 1: keep the rows this filter rejects");
    }
}

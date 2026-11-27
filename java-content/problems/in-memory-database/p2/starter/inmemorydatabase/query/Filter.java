package inmemorydatabase.query;

import inmemorydatabase.model.Row;
import java.util.Objects;

/** A condition a row either matches or not. Filters combine with and, or and not. */
public interface Filter {
    /** Whether the row passes this filter. */
    boolean matches(Row row);

    /** A filter that keeps the rows passing both this filter and the other one. */
    default Filter and(Filter other) {
        Objects.requireNonNull(other, "other");
        return row -> matches(row) && other.matches(row);
    }

    /** A filter that keeps the rows passing this filter, the other one, or both. */
    default Filter or(Filter other) {
        Objects.requireNonNull(other, "other");
        return row -> matches(row) || other.matches(row);
    }

    /** A filter that keeps exactly the rows this filter rejects. */
    default Filter not() {
        return row -> !matches(row);
    }
}

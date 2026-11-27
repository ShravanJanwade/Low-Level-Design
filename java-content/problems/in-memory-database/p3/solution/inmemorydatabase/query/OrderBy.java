package inmemorydatabase.query;

import inmemorydatabase.model.Row;
import java.util.Comparator;
import java.util.Objects;

/** One sort key of a query: a column and a direction. */
public record OrderBy(String column, SortOrder order) {
    public OrderBy {
        Objects.requireNonNull(column, "column");
        Objects.requireNonNull(order, "order");
    }

    /** Compares two rows by this column, in this key's direction. */
    public Comparator<Row> comparator() {
        Comparator<Row> ascending = (a, b) -> Filters.compare(a.get(column), b.get(column));
        return order == SortOrder.ASC ? ascending : ascending.reversed();
    }
}

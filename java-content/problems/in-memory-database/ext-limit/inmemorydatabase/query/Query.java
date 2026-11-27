package inmemorydatabase.query;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.OptionalInt;

/** An immutable select statement: the table, the filter its rows must match, their order and a limit. */
public final class Query {
    private final String table;
    private final Filter where;
    private final List<OrderBy> orderBy;
    private final OptionalInt limit;

    private Query(Builder builder) {
        this.table = builder.table;
        this.where = builder.where == null ? Filters.all() : builder.where;
        this.orderBy = List.copyOf(builder.orderBy);
        this.limit = builder.limit;
    }

    /** Starts building a query that reads one table. */
    public static Builder from(String table) {
        return new Builder(table);
    }

    /** The table this query reads. */
    public String table() {
        return table;
    }

    /** The filter every returned row matches; a query built without where matches every row. */
    public Filter where() {
        return where;
    }

    /** The sort keys, most important first; empty means insertion order. */
    public List<OrderBy> orderBy() {
        return orderBy;
    }

    /** The most rows to return, counted after sorting; empty means every matching row. */
    public OptionalInt limit() {
        return limit;
    }

    /** Collects the parts of a query step by step; build() hands back an immutable Query. */
    public static final class Builder {
        private final String table;
        private final List<OrderBy> orderBy = new ArrayList<>();
        private Filter where;
        private OptionalInt limit = OptionalInt.empty();

        private Builder(String table) {
            this.table = Objects.requireNonNull(table, "table");
        }

        /** Adds a filter. Calling where again keeps only the rows that match every filter given. */
        public Builder where(Filter filter) {
            Objects.requireNonNull(filter, "filter");
            where = where == null ? filter : where.and(filter);
            return this;
        }

        /** Sorts the result by a column. A later orderBy breaks ties left by the earlier ones. */
        public Builder orderBy(String column, SortOrder order) {
            orderBy.add(new OrderBy(column, order));
            return this;
        }

        /** Keeps at most this many rows, after sorting. */
        public Builder limit(int maxRows) {
            if (maxRows < 1) {
                throw new IllegalArgumentException("A limit must be at least 1, got " + maxRows);
            }
            limit = OptionalInt.of(maxRows);
            return this;
        }

        /** The query as built so far; later calls on this builder never change it. */
        public Query build() {
            return new Query(this);
        }
    }
}

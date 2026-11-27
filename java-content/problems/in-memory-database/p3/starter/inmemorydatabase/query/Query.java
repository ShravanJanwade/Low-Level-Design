package inmemorydatabase.query;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** An immutable select statement: the table to read, the filter its rows must match, and their order. */
public final class Query {
    private final String table;
    private final Filter where;
    private final List<OrderBy> orderBy;

    private Query(Builder builder) {
        this.table = builder.table;
        this.where = builder.where == null ? Filters.all() : builder.where;
        this.orderBy = List.copyOf(builder.orderBy);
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

    /** Collects the parts of a query step by step; build() hands back an immutable Query. */
    public static final class Builder {
        private final String table;
        private final List<OrderBy> orderBy = new ArrayList<>();
        private Filter where;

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

        /** The query as built so far; later calls on this builder never change it. */
        public Query build() {
            return new Query(this);
        }
    }
}

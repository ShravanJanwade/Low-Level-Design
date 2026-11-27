package inmemorydatabase.query;

import java.util.Objects;

/** An immutable select statement: the table to read and the filter its rows must match. */
public final class Query {
    private final String table;
    private final Filter where;

    private Query(Builder builder) {
        this.table = builder.table;
        this.where = builder.where == null ? Filters.all() : builder.where;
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

    /** Collects the parts of a query step by step; build() hands back an immutable Query. */
    public static final class Builder {
        private final String table;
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

        /** The query as built so far; later calls on this builder never change it. */
        public Query build() {
            return new Query(this);
        }
    }
}

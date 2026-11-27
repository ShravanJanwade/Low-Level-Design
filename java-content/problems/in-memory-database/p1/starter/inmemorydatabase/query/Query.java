package inmemorydatabase.query;

/** An immutable select statement: the table to read and the filter its rows must match. */
public final class Query {

    /** Starts building a query that reads one table. */
    public static Builder from(String table) {
        throw new UnsupportedOperationException("Part 1: start a builder for this table");
    }

    /** The table this query reads. */
    public String table() {
        throw new UnsupportedOperationException("Part 1: return the table name");
    }

    /** The filter every returned row matches; a query built without where matches every row. */
    public Filter where() {
        throw new UnsupportedOperationException("Part 1: return the filter, or one that matches every row");
    }

    /** Collects the parts of a query step by step; build() hands back an immutable Query. */
    public static final class Builder {

        /** Adds a filter. Calling where again keeps only the rows that match every filter given. */
        public Builder where(Filter filter) {
            throw new UnsupportedOperationException("Part 1: remember the filter, combined with any earlier one");
        }

        /** The query as built so far; later calls on this builder never change it. */
        public Query build() {
            throw new UnsupportedOperationException("Part 1: build an immutable Query");
        }
    }
}

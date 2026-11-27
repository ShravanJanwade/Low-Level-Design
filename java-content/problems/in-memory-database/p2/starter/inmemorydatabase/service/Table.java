package inmemorydatabase.service;

import inmemorydatabase.model.Column;
import inmemorydatabase.model.Row;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** One table: its schema and its rows, in the order they were inserted. */
final class Table {
    private final Schema schema;
    private final List<Row> rows = new ArrayList<>();

    Table(String name, List<Column> columns) {
        this.schema = new Schema(name, columns);
    }

    /** Checks the values against the schema, then stores them as a new row. */
    void insert(Map<String, ?> values) {
        rows.add(schema.checkedRow(values));
    }

    /** The rows that match the query's filter, found by scanning the whole table. */
    QueryResult select(Query query) {
        List<Row> matches = new ArrayList<>();
        for (Row row : rows) {
            if (query.where().matches(row)) {
                matches.add(row);
            }
        }
        return new QueryResult(matches, rows.size());
    }
}

package inmemorydatabase.query;

import inmemorydatabase.model.Row;
import java.util.List;

/** What a select returns: the matching rows, and how many stored rows it examined to find them. */
public record QueryResult(List<Row> rows, int rowsScanned) {
    public QueryResult {
        rows = List.copyOf(rows);
        if (rowsScanned < 0) {
            throw new IllegalArgumentException("rowsScanned cannot be negative, got " + rowsScanned);
        }
    }
}

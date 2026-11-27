package inmemorydatabase.query;

import inmemorydatabase.model.Row;
import java.util.Objects;

/** Rows whose column equals a value. A record, so a table can read the column and use its index. */
public record Equals(String column, Object value) implements Filter {
    public Equals {
        Objects.requireNonNull(column, "column");
        Objects.requireNonNull(value, "value");
    }

    @Override
    public boolean matches(Row row) {
        return row.get(column).equals(value);
    }
}

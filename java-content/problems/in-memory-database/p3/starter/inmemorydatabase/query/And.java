package inmemorydatabase.query;

import inmemorydatabase.model.Row;
import java.util.Objects;

/** Rows that match both filters. A record, so a table can look inside it for an indexed eq. */
public record And(Filter left, Filter right) implements Filter {
    public And {
        Objects.requireNonNull(left, "left");
        Objects.requireNonNull(right, "right");
    }

    @Override
    public boolean matches(Row row) {
        return left.matches(row) && right.matches(row);
    }
}

package inmemorydatabase.model;

import inmemorydatabase.exception.ColumnNotFoundException;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

/** One stored row: an unmodifiable map from column name to value, kept in the order given. */
public record Row(Map<String, Object> values) {
    public Row {
        Map<String, Object> copy = new LinkedHashMap<>();
        Objects.requireNonNull(values, "values")
                .forEach((column, value) -> copy.put(
                        Objects.requireNonNull(column, "column"),
                        Objects.requireNonNull(value, () -> "value of " + column)));
        values = Collections.unmodifiableMap(copy);
    }

    /** The value in one column. Throws ColumnNotFoundException when the row has no such column. */
    public Object get(String column) {
        Object value = values.get(column);
        if (value == null) {
            throw new ColumnNotFoundException(column);
        }
        return value;
    }

    @Override
    public String toString() {
        return values.toString();
    }
}

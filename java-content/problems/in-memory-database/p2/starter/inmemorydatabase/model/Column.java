package inmemorydatabase.model;

import java.util.Objects;

/** One column of a table: its name and the type of value it holds. */
public record Column(String name, ColumnType type) {
    public Column {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(type, "type");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A column needs a name");
        }
    }
}

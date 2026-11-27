package dailygrind.storage;

import java.util.Objects;

/** A table in the café, identified by its number. Type arguments are objects, so the id is an Integer. */
public record Table(Integer id, int seats) implements Identifiable<Integer> {
    public Table {
        Objects.requireNonNull(id, "id");
        if (seats <= 0) {
            throw new IllegalArgumentException("a table needs at least one seat");
        }
    }
}

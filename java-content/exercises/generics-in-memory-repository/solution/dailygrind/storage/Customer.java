package dailygrind.storage;

import java.util.Objects;

/** A loyalty customer, identified by text such as "C-42". */
public record Customer(String id, String name) implements Identifiable<String> {
    public Customer {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
    }
}

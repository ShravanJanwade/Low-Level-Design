package qasite.model;

import java.util.Objects;

/** Someone who asks, answers and votes. */
public record User(String id, String name) {
    public User {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
    }
}

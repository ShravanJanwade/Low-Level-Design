package librarymanagement.model;

import java.util.Objects;

/** A library member, by id and name. Leave this file as it is. */
public record Member(String id, String name) {
    public Member {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
        if (id.isBlank() || name.isBlank()) {
            throw new IllegalArgumentException("A member needs an id and a name");
        }
    }
}

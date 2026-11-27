package library;

import java.util.Objects;

/** A registered reader, known by the id the library gave them. */
public final class Member {
    private final String id;
    private final String name;

    public Member(String id, String name) {
        this.id = Objects.requireNonNull(id, "id");
        this.name = Objects.requireNonNull(name, "name");
    }

    public String id() {
        return id;
    }

    public String name() {
        return name;
    }
}

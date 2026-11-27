package dailygrind.shifts;

import java.util.Objects;

/** A barista on Daily Grind's staff. */
public final class Barista {
    private final String name;

    public Barista(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }
}

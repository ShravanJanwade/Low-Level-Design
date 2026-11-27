package dailygrind.equipment;

import java.util.Objects;

/** A brewing machine. It owns the shared fields and steps; each machine fills in extract(). */
public abstract class Machine {
    private static final int DAILY_LIMIT = 200;

    private final String name;
    private int cupsBrewed;

    protected Machine(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public final String name() {
        return name;
    }

    public final String brew(String drink) {
        if (cupsBrewed >= DAILY_LIMIT) {
            throw new IllegalStateException(name + " has brewed " + DAILY_LIMIT + " cups today");
        }
        cupsBrewed++;
        return name + " heats water, then " + extract(drink);
    }

    public final int cupsBrewed() {
        return cupsBrewed;
    }

    protected abstract String extract(String drink);
}

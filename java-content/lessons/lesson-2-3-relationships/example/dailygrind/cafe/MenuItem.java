package dailygrind.cafe;

import java.util.Objects;

/** Anything Daily Grind sells. Each kind of item extends this class and labels itself. */
public abstract class MenuItem {
    private final String name;
    private final long priceCents;

    protected MenuItem(String name, long priceCents) {
        this.name = Objects.requireNonNull(name, "name");
        this.priceCents = priceCents;
    }

    public String name() {
        return name;
    }

    public long priceCents() {
        return priceCents;
    }

    public abstract String label();
}

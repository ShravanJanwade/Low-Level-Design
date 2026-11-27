package dailygrind.ordering;

import java.util.Objects;

/** A drink as the menu lists it: a name and a base price, before size or extras. */
public record MenuItem(String name, long basePriceCents) {
    public MenuItem {
        Objects.requireNonNull(name, "name");
        if (basePriceCents < 0) {
            throw new IllegalArgumentException("basePriceCents must not be negative");
        }
    }
}

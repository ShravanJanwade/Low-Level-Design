package dailygrind.till;

import java.util.Objects;

/** A drink as the menu lists it: a name and a base price. */
public record MenuItem(String name, long basePriceCents) {
    public MenuItem {
        Objects.requireNonNull(name, "name");
    }
}

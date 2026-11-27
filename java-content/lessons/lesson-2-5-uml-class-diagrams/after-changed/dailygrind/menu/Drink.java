package dailygrind.menu;

import java.util.Objects;

/** A drink on the menu. Its data cannot change once it is created. */
public record Drink(String name, long priceCents) {
    public Drink {
        Objects.requireNonNull(name, "name");
    }
}

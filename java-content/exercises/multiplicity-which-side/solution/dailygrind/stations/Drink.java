package dailygrind.stations;

import java.util.Objects;

/** A drink on the menu. */
public record Drink(String name) {
    public Drink {
        Objects.requireNonNull(name, "name");
    }
}

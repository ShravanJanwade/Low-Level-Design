package dailygrind.catering;

import java.util.Objects;

/** The counter till: rings up one walk-in cup at a time. */
public final class Till {
    private final DrinkTypes types;

    public Till(DrinkTypes types) {
        this.types = Objects.requireNonNull(types, "types");
    }

    public Cup ring(String drink, String customer) {
        return new Cup(types.of(drink), customer);
    }
}

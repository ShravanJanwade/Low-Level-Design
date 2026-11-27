package dailygrind.orders;

import java.util.Objects;

/** The same order as a record: its components declare the fields, the constructor and the accessors. */
public record Order(int ticket, String drink, int shots) {
    public static final int STANDARD_SHOTS = 1;
    private static final int MAX_SHOTS = 4;

    public Order {
        if (ticket < 1) {
            throw new IllegalArgumentException("ticket must be 1 or more");
        }
        if (shots < 1 || shots > MAX_SHOTS) {
            throw new IllegalArgumentException("shots must be from 1 to " + MAX_SHOTS);
        }
        Objects.requireNonNull(drink, "drink");
    }

    public Order(int ticket, String drink) {
        this(ticket, drink, STANDARD_SHOTS);
    }
}

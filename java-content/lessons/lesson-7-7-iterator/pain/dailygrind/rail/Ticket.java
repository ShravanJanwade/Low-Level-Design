package dailygrind.rail;

import java.util.Objects;

/** One order ticket on the rail above the bar. */
public record Ticket(int number, String drink) {
    public Ticket {
        Objects.requireNonNull(drink, "drink");
    }
}

package dailygrind.bar;

import java.util.Objects;

/** One order ticket at the bar. Numbers go up as orders arrive; rush tickets come from the app. */
public record Ticket(int number, String drink, boolean rush) {
    public Ticket {
        Objects.requireNonNull(drink, "drink");
    }

    @Override
    public String toString() {
        return "#" + number + " " + drink + (rush ? " (rush)" : "");
    }
}

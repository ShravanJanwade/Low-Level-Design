package dailygrind.happyhour;

import java.time.Clock;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Objects;

/** Prints one line per sale, starting with the time on the clock it is given. */
public final class ReceiptPrinter {
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");
    private final Clock clock;

    public ReceiptPrinter(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public String print(String item, long priceCents) {
        return LocalTime.now(clock).format(TIME) + " " + item + " " + priceCents;
    }
}

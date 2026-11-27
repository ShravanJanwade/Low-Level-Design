package dailygrind.orders;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Objects;
import java.util.concurrent.atomic.AtomicReference;

/** Hands out pickup numbers, starting again at 1 every morning, without ever taking a lock. */
public final class OrderNumbers {
    private final Clock clock;
    private final AtomicReference<Day> current;

    public OrderNumbers(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
        this.current = new AtomicReference<>(new Day(LocalDate.now(clock), 0));
    }

    /** The next pickup number for today. */
    public OrderNumber next() {
        while (true) {
            Day seen = current.get();
            Day next = seen.next(LocalDate.now(clock));
            if (current.compareAndSet(seen, next)) {
                return new OrderNumber(next.date(), next.last());
            }
        }
    }

    /** A date and the last number handed out on it. Immutable, so it is swapped, never changed. */
    private record Day(LocalDate date, int last) {
        Day next(LocalDate today) {
            return today.equals(date) ? new Day(date, last + 1) : new Day(today, 1);
        }
    }
}

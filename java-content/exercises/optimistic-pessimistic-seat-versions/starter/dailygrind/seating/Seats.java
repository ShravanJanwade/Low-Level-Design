package dailygrind.seating;

import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.TreeMap;

/** One version of a show's seat map. Immutable: booking a seat makes the next version. */
public record Seats(long version, int capacity, Map<Integer, String> holders) {
    public Seats {
        if (version < 1) {
            throw new IllegalArgumentException("Versions start at 1: " + version);
        }
        if (capacity < 1) {
            throw new IllegalArgumentException("A show needs at least one seat: " + capacity);
        }
        holders = Collections.unmodifiableMap(new TreeMap<>(holders));
    }

    /** Version 1 of a show where every seat is free. */
    public static Seats empty(int capacity) {
        return new Seats(1, capacity, Map.of());
    }

    /** The next version, with the seat given to the customer. */
    public Seats with(int seat, String customer) {
        Objects.requireNonNull(customer, "customer");
        if (seat < 1 || seat > capacity) {
            throw new IllegalArgumentException("There is no seat " + seat);
        }
        if (holders.containsKey(seat)) {
            throw new SeatTakenException(seat, holders.get(seat));
        }
        Map<Integer, String> next = new TreeMap<>(holders);
        next.put(seat, customer);
        return new Seats(version + 1, capacity, next);
    }

    public Optional<String> holderOf(int seat) {
        return Optional.ofNullable(holders.get(seat));
    }

    /** The lowest free seat; throws IllegalStateException when the show is sold out. */
    public int firstFree() {
        for (int seat = 1; seat <= capacity; seat++) {
            if (!holders.containsKey(seat)) {
                return seat;
            }
        }
        throw new IllegalStateException("Sold out");
    }
}

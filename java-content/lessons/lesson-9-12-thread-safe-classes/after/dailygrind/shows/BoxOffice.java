package dailygrind.shows;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Seats for every evening show. Thread-safe: it takes its own lock, so callers never lock. */
public final class BoxOffice {
    private final Map<String, Map<Integer, String>> holders = new HashMap<>(); // guarded by this

    public BoxOffice(String... shows) {
        for (String show : shows) {
            holders.put(show, new HashMap<>());
        }
    }

    /** Sells the seat to the customer; false if someone already holds it. */
    public synchronized boolean book(String show, int seat, String customer) {
        return seatsOf(show).putIfAbsent(seat, customer) == null;
    }

    public synchronized Optional<String> holderOf(String show, int seat) {
        return Optional.ofNullable(seatsOf(show).get(seat));
    }

    private Map<Integer, String> seatsOf(String show) {
        Map<Integer, String> seats = holders.get(show);
        if (seats == null) {
            throw new IllegalArgumentException("No show called " + show);
        }
        return seats;
    }
}

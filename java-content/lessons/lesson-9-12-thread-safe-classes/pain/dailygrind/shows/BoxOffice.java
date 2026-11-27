package dailygrind.shows;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Seats for every evening show. Not thread-safe: callers must hold this object's lock. */
public final class BoxOffice {
    private final Map<String, Map<Integer, String>> holders = new HashMap<>();

    public BoxOffice(String... shows) {
        for (String show : shows) {
            holders.put(show, new HashMap<>());
        }
    }

    public boolean isFree(String show, int seat) {
        return !seatsOf(show).containsKey(seat);
    }

    public void reserve(String show, int seat, String customer) {
        seatsOf(show).put(seat, customer);
    }

    public Optional<String> holderOf(String show, int seat) {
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

package dailygrind.shows;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/** Seats for every evening show. Not thread-safe: callers must hold lockFor(show) for each sale. */
public final class BoxOffice {
    private final Map<String, Map<Integer, String>> holders = new HashMap<>();
    private final Map<String, Object> locks = new ConcurrentHashMap<>();

    public BoxOffice(String... shows) {
        for (String show : shows) {
            holders.put(show, new HashMap<>());
        }
    }

    /** The lock a caller must hold while it checks and reserves seats for this show. */
    public Object lockFor(String show) {
        seatsOf(show);
        return locks.computeIfAbsent(show, name -> new Object());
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

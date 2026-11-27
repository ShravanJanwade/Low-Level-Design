package dailygrind.shows;

import java.util.HashMap;
import java.util.Map;

/** A box office that says it is thread-safe. Three of its lines say otherwise. */
public final class BoxOffice {
    private final Map<String, Map<Integer, String>> holders = new HashMap<>(); // guarded by this
    private int sold; // guarded by this

    public BoxOffice(String... shows) {
        for (String show : shows) {
            holders.put(show, new HashMap<>());
        }
    }

    public synchronized boolean isFree(String show, int seat) {
        return !holders.get(show).containsKey(seat);
    }

    public synchronized void reserve(String show, int seat, String customer) {
        holders.get(show).put(seat, customer);
        sold++;
    }

    public boolean book(String show, int seat, String customer) {
        if (isFree(show, seat)) {
            reserve(show, seat, customer);
            return true;
        }
        return false;
    }

    public synchronized Map<Integer, String> seatsOf(String show) {
        return holders.get(show);
    }

    public int sold() {
        return sold;
    }
}

package dailygrind.shows;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** One show's seats, guarded by the show's own lock. */
final class Show {
    private final Map<Integer, String> holders = new HashMap<>(); // guarded by this

    synchronized boolean book(int seat, String customer) {
        return holders.putIfAbsent(seat, customer) == null;
    }

    synchronized Optional<String> holderOf(int seat) {
        return Optional.ofNullable(holders.get(seat));
    }
}

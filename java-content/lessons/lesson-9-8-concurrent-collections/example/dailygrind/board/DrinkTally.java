package dailygrind.board;

import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;

/** Counts today's orders per drink for the barista board, from every till at once. */
public final class DrinkTally {
    private final ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();

    /** Counts one more order of the drink and returns the new count. */
    public int record(String drink) {
        return counts.merge(Objects.requireNonNull(drink, "drink"), 1, Integer::sum);
    }

    /** How many of the drink have been ordered today. */
    public int count(String drink) {
        return counts.getOrDefault(Objects.requireNonNull(drink, "drink"), 0);
    }

    /** Every count, sorted by drink. Tills can keep ringing while this copies. */
    public Map<String, Integer> snapshot() {
        return new TreeMap<>(counts);
    }
}

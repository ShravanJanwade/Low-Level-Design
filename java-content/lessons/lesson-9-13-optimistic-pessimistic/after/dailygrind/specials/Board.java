package dailygrind.specials;

import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;

/** One version of the specials board. Immutable: every edit makes a new Board. */
public record Board(long version, Map<String, Long> prices) {
    public Board {
        if (version < 1) {
            throw new IllegalArgumentException("Versions start at 1: " + version);
        }
        prices = Collections.unmodifiableMap(new TreeMap<>(prices));
    }

    /** The next version, with the item at the new price. */
    public Board withPrice(String item, long cents) {
        Objects.requireNonNull(item, "item");
        Map<String, Long> next = new TreeMap<>(prices);
        next.put(item, cents);
        return new Board(version + 1, next);
    }

    /** The next version, with the item taken off the board. */
    public Board without(String item) {
        Map<String, Long> next = new TreeMap<>(prices);
        next.remove(item);
        return new Board(version + 1, next);
    }
}

package dailygrind.prices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/**
 * Keeps head office's prices close to the tills. It is thread-safe, but synchronized lets one till
 * in at a time, even when every till only wants to read.
 */
public final class PriceCache {
    private final HeadOffice headOffice;
    private final Map<String, Long> prices = new HashMap<>(); // guarded by this

    public PriceCache(HeadOffice headOffice) {
        this.headOffice = Objects.requireNonNull(headOffice, "headOffice");
    }

    /** The cached price of a drink, asking head office the first time it is requested. */
    public synchronized long price(String item) {
        Objects.requireNonNull(item, "item");
        Long cents = prices.get(item);
        if (cents == null) {
            cents = headOffice.priceOf(item);
            prices.put(item, cents);
        }
        return cents;
    }

    /** Sets a new price that every till sees from now on. */
    public synchronized void reprice(String item, long cents) {
        Objects.requireNonNull(item, "item");
        if (cents < 0) {
            throw new IllegalArgumentException("A price cannot be negative: " + cents);
        }
        prices.put(item, cents);
    }
}

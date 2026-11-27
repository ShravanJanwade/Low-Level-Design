package dailygrind.prices;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Stands in for a PriceService and reuses each price until it is as old as the time to live. */
public final class CachingPriceService implements PriceService {
    private final PriceService supplier;
    private final Clock clock;
    private final Duration timeToLive;
    private final Map<String, Entry> cache = new HashMap<>();

    public CachingPriceService(PriceService supplier, Clock clock, Duration timeToLive) {
        this.supplier = Objects.requireNonNull(supplier, "supplier");
        this.clock = Objects.requireNonNull(clock, "clock");
        this.timeToLive = Objects.requireNonNull(timeToLive, "timeToLive");
        if (timeToLive.isZero() || timeToLive.isNegative()) {
            throw new IllegalArgumentException("time to live must be positive");
        }
    }

    @Override
    public long priceCents(String item) {
        Instant now = clock.instant();
        Entry entry = cache.get(item);
        if (entry != null && now.isBefore(entry.fetchedAt().plus(timeToLive))) {
            return entry.priceCents();
        }
        long price = supplier.priceCents(item);
        cache.put(item, new Entry(price, now));
        return price;
    }

    /** One saved price and the moment it was fetched. */
    private record Entry(long priceCents, Instant fetchedAt) {}
}

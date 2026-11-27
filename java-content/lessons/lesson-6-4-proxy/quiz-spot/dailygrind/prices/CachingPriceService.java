package dailygrind.prices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** A first attempt at a caching proxy for prices. */
public final class CachingPriceService implements PriceService {
    private static final Map<String, Long> CACHE = new HashMap<>();

    private final PriceService supplier;

    public CachingPriceService(PriceService supplier) {
        this.supplier = Objects.requireNonNull(supplier, "supplier");
    }

    @Override
    public long priceCents(String item) {
        if (CACHE.containsKey(item)) {
            return CACHE.get(item);
        }
        try {
            CACHE.put(item, supplier.priceCents(item));
            return supplier.priceCents(item);
        } catch (IllegalArgumentException unknownItem) {
            CACHE.put(item, 0L);
            return 0;
        }
    }
}

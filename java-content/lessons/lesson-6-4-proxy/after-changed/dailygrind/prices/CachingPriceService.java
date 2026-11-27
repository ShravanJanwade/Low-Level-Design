package dailygrind.prices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Stands in for a PriceService and remembers each price, so repeat questions skip the slow call. */
public final class CachingPriceService implements PriceService {
    private final PriceService supplier;
    private final Map<String, Long> cache = new HashMap<>();

    public CachingPriceService(PriceService supplier) {
        this.supplier = Objects.requireNonNull(supplier, "supplier");
    }

    @Override
    public long priceCents(String item) {
        Long cached = cache.get(item);
        if (cached != null) {
            return cached;
        }
        long price = supplier.priceCents(item);
        cache.put(item, price);
        return price;
    }

    public void refresh() {
        cache.clear();
    }
}

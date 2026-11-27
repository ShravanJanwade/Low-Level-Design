package dailygrind.prices;

import java.util.Map;
import java.util.Objects;

/** Asks the supplier's server for each price: always right, but every call is a slow network round trip. */
public final class SupplierPriceService implements PriceService {
    private final Map<String, Long> catalog;
    private int calls;

    public SupplierPriceService(Map<String, Long> catalog) {
        this.catalog = Map.copyOf(Objects.requireNonNull(catalog, "catalog"));
    }

    @Override
    public long priceCents(String item) {
        calls++; // stands in for the slow trip to the supplier
        Long price = catalog.get(item);
        if (price == null) {
            throw new IllegalArgumentException("unknown item: " + item);
        }
        return price;
    }

    public int calls() {
        return calls;
    }
}

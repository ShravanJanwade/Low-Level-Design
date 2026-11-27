package dailygrind.prices;

import java.util.Map;

/** A supplier's price list for bottled drinks. Its interface is not ours: SKU codes and int cents. */
public final class BottleSupplier {
    private final Map<String, Integer> centsBySku = Map.of("CB-330", 375, "OJ-250", 300);

    public int unitPriceCents(String sku) {
        Integer cents = centsBySku.get(sku);
        if (cents == null) {
            throw new IllegalArgumentException("unknown SKU: " + sku);
        }
        return cents;
    }
}

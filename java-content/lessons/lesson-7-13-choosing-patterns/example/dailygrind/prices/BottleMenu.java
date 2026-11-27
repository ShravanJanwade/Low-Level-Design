package dailygrind.prices;

import java.util.Map;
import java.util.Objects;

/** An adapter: it makes the supplier's price list look like a Menu, translating each call. */
public final class BottleMenu implements Menu {
    private static final Map<String, String> SKU_BY_DRINK =
            Map.of("cold brew can", "CB-330", "orange juice", "OJ-250");

    private final BottleSupplier supplier;

    public BottleMenu(BottleSupplier supplier) {
        this.supplier = Objects.requireNonNull(supplier, "supplier");
    }

    @Override
    public long priceCents(String drink) {
        String sku = SKU_BY_DRINK.get(drink);
        if (sku == null) {
            throw new IllegalArgumentException("the supplier does not sell " + drink);
        }
        return supplier.unitPriceCents(sku);
    }
}

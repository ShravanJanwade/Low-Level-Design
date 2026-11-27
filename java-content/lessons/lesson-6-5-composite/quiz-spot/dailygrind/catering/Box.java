package dailygrind.catering;

import java.util.List;
import java.util.Objects;

/** A first attempt at a box that can hold products and boxes. */
public final class Box implements CateringItem {
    private final String name;
    private final List<CateringItem> items;

    public Box(String name, List<CateringItem> items) {
        this.name = Objects.requireNonNull(name, "name");
        this.items = items;
    }

    @Override
    public String name() {
        return name;
    }

    @Override
    public long priceCents() {
        long total = 0;
        for (CateringItem item : items) {
            if (item instanceof Product product) {
                total += product.priceCents();
            } else if (item instanceof Box box) {
                total += box.priceCents();
            }
        }
        return total;
    }

    @Override
    public int itemCount() {
        return items.size();
    }
}

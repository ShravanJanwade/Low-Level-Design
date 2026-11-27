package dailygrind.catering;

import java.util.List;

/** A catering order: one list of items, each a product or a box of any depth. */
public final class CateringOrder {
    private final List<CateringItem> items;

    public CateringOrder(List<CateringItem> items) {
        this.items = List.copyOf(items);
    }

    public long totalCents() {
        long total = 0;
        for (CateringItem item : items) {
            total += item.priceCents();
        }
        return total;
    }

    public int itemCount() {
        int count = 0;
        for (CateringItem item : items) {
            count += item.itemCount();
        }
        return count;
    }
}

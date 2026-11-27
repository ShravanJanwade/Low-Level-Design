package dailygrind.sales;

import java.util.List;

/** A printed receipt: the items sold, frozen at the moment of sale. */
public record Receipt(List<MenuItem> items) {
    public Receipt {
        items = List.copyOf(items);
        if (items.isEmpty()) {
            throw new IllegalArgumentException("a receipt needs at least one item");
        }
    }

    public long totalCents() {
        long total = 0;
        for (MenuItem item : items) {
            total += item.priceCents();
        }
        return total;
    }
}

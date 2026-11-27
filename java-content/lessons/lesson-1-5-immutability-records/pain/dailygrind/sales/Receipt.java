package dailygrind.sales;

import java.util.List;

/** A receipt for one sale. */
public class Receipt {
    private final List<MenuItem> items;

    public Receipt(List<MenuItem> items) {
        this.items = items;
    }

    public long totalCents() {
        long total = 0;
        for (MenuItem item : items) {
            total += item.getPriceCents();
        }
        return total;
    }
}

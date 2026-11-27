package dailygrind.sales;

import java.util.ArrayList;
import java.util.List;

/** A receipt for one sale. It copies every item, so later price changes cannot rewrite it. */
public class Receipt {
    private final List<MenuItem> items = new ArrayList<>();

    public Receipt(List<MenuItem> sold) {
        for (MenuItem item : sold) {
            items.add(new MenuItem(item.getName(), item.getPriceCents(), item.isVegan()));
        }
    }

    public long totalCents() {
        long total = 0;
        for (MenuItem item : items) {
            total += item.getPriceCents();
        }
        return total;
    }

    public MenuItem item(int index) {
        MenuItem item = items.get(index);
        return new MenuItem(item.getName(), item.getPriceCents(), item.isVegan()); // copy on the way out too
    }
}

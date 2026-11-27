package dailygrind.catering;

import java.util.List;
import java.util.Objects;

/** A box of catering items, which may include other boxes. It answers by asking each item inside. */
public final class Box implements CateringItem {
    private final String name;
    private final List<CateringItem> items;

    public Box(String name, List<CateringItem> items) {
        this.name = Objects.requireNonNull(name, "name");
        this.items = List.copyOf(items);
    }

    @Override
    public String name() {
        return name;
    }

    @Override
    public long priceCents() {
        long total = 0;
        for (CateringItem item : items) {
            total += item.priceCents();
        }
        return total;
    }

    @Override
    public int itemCount() {
        int count = 0;
        for (CateringItem item : items) {
            count += item.itemCount();
        }
        return count;
    }
}

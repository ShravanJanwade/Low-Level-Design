package dailygrind.till;

import java.util.Objects;

/** One drink on an order. It has the item and the size, so it prices itself. */
public record OrderLine(MenuItem item, Size size) {
    public OrderLine {
        Objects.requireNonNull(item, "item");
        Objects.requireNonNull(size, "size");
    }

    public long priceCents() {
        return item.basePriceCents() + size.extraCents();
    }
}

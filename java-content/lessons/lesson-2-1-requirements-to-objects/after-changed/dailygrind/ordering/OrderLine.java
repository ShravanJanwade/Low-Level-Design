package dailygrind.ordering;

import java.util.Objects;

/** One drink as ordered: a menu item in a size. */
public record OrderLine(MenuItem item, Size size) {
    public OrderLine {
        Objects.requireNonNull(item, "item");
        Objects.requireNonNull(size, "size");
    }

    public long priceCents() {
        return item.basePriceCents() + size.extraCents();
    }
}

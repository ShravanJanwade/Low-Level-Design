package dailygrind.ordering;

import java.util.Objects;

/** One drink as ordered: a menu item in a size, with or without oat milk. */
public record OrderLine(MenuItem item, Size size, boolean oatMilk) {
    private static final long OAT_MILK_CENTS = 60;

    public OrderLine {
        Objects.requireNonNull(item, "item");
        Objects.requireNonNull(size, "size");
    }

    public long priceCents() {
        return item.basePriceCents() + size.extraCents() + (oatMilk ? OAT_MILK_CENTS : 0);
    }
}

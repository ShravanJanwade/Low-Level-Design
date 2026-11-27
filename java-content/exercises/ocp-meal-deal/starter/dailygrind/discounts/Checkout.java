package dailygrind.discounts;

import java.util.ArrayList;
import java.util.List;

/** Totals an order and applies every discount it was given. New discounts need no edits here. */
public class Checkout {
    private final List<Discount> discounts;

    public Checkout(List<Discount> discounts) {
        this.discounts = List.copyOf(discounts);
    }

    /** The subtotal minus every discount, and never below zero. */
    public long totalCents(Order order) {
        long off = 0;
        for (Discount discount : discounts) {
            off += discount.amountOffCents(order);
        }
        return Math.max(0, order.subtotalCents() - off);
    }

    /** One receipt line for each discount that applies, such as "staff -122". */
    public List<String> discountLines(Order order) {
        List<String> lines = new ArrayList<>();
        for (Discount discount : discounts) {
            long off = discount.amountOffCents(order);
            if (off > 0) {
                lines.add(discount.name() + " -" + off);
            }
        }
        return lines;
    }
}

package shoppingcart.checkout;

import java.util.List;
import shoppingcart.discount.Saving;
import shoppingcart.model.LineItem;

/** Part 2: what the customer pays: the lines, the subtotal, each saving, and the total. */
public record Receipt(List<LineItem> items, long subtotalCents, List<Saving> savings) {

    /** Every saving added up, in cents. */
    public long savedCents() {
        throw new UnsupportedOperationException("Part 2: add up the savings");
    }

    /** The subtotal less the savings, in cents. */
    public long totalCents() {
        throw new UnsupportedOperationException("Part 2: subtract the savings from the subtotal");
    }
}

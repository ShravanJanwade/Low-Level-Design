package shoppingcart.checkout;

import java.util.List;
import shoppingcart.discount.Saving;
import shoppingcart.model.LineItem;

/** What the customer pays: the lines, the subtotal, each saving, and the total. */
public record Receipt(List<LineItem> items, long subtotalCents, List<Saving> savings) {

    public Receipt {
        items = List.copyOf(items);
        savings = List.copyOf(savings);
    }

    /** Every saving added up, in cents. */
    public long savedCents() {
        long saved = 0;
        for (Saving saving : savings) {
            saved = Math.addExact(saved, saving.cents());
        }
        return saved;
    }

    /** The subtotal less the savings, in cents. */
    public long totalCents() {
        return subtotalCents - savedCents();
    }
}

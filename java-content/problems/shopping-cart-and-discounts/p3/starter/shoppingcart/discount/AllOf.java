package shoppingcart.discount;

import java.util.List;
import shoppingcart.model.LineItem;

/** Part 3: stacks discounts: every saving of every part counts, but never more than the subtotal. */
public final class AllOf implements Discount {

    public AllOf(List<Discount> parts) {
        throw new UnsupportedOperationException("Part 3: keep a copy of the parts");
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        throw new UnsupportedOperationException("Part 3: collect every part's savings, trimming the last one at the subtotal");
    }
}

package shoppingcart.discount;

import java.util.List;
import shoppingcart.model.LineItem;

/** Part 3: the customer gets whichever choice saves the most; a tie goes to the first one listed. */
public final class BestOf implements Discount {

    public BestOf(List<Discount> choices) {
        throw new UnsupportedOperationException("Part 3: keep a copy of the choices");
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        throw new UnsupportedOperationException("Part 3: return the savings of the choice with the biggest total");
    }
}

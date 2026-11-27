package shoppingcart.discount;

import java.util.List;
import shoppingcart.model.LineItem;

/** A rule that takes money off: what it saves on a cart's lines. Leave this file as it is. */
public interface Discount {

    /** A discount that never saves anything, for a checkout with no offer running. */
    Discount NONE = items -> List.of();

    /** The savings this discount gives on these lines; empty when it does not apply. */
    List<Saving> savingsOn(List<LineItem> items);
}

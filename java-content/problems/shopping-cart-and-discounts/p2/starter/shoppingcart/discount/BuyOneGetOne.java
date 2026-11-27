package shoppingcart.discount;

import java.util.List;
import shoppingcart.model.LineItem;
import shoppingcart.spec.ProductSpec;

/** Part 2: every second unit of a matching product is free. */
public final class BuyOneGetOne implements Discount {

    public BuyOneGetOne(String name, ProductSpec appliesTo) {
        throw new UnsupportedOperationException("Part 2: keep the name and the rule");
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        throw new UnsupportedOperationException("Part 2: for each matching line, quantity / 2 units are free");
    }
}

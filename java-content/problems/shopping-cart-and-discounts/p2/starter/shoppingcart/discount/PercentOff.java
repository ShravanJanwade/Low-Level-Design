package shoppingcart.discount;

import java.util.List;
import shoppingcart.model.LineItem;
import shoppingcart.spec.ProductSpec;

/** Part 2: a percentage off the matching items, once they come to at least a threshold. */
public final class PercentOff implements Discount {

    public PercentOff(String name, int percent, long thresholdCents, ProductSpec appliesTo) {
        throw new UnsupportedOperationException("Part 2: keep the name, the percent (1 to 100), the threshold and the rule");
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        throw new UnsupportedOperationException("Part 2: total the matching lines, check the threshold, round half up to a cent");
    }
}

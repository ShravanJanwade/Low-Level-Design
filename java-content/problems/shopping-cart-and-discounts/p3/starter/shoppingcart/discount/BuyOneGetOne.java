package shoppingcart.discount;

import java.util.List;
import java.util.Objects;
import shoppingcart.model.LineItem;
import shoppingcart.spec.ProductSpec;

/** Every second unit of a matching product is free. Units pair up within one product, never across two. */
public final class BuyOneGetOne implements Discount {
    private final String name;
    private final ProductSpec appliesTo;

    public BuyOneGetOne(String name, ProductSpec appliesTo) {
        this.name = Objects.requireNonNull(name, "name");
        this.appliesTo = Objects.requireNonNull(appliesTo, "appliesTo");
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        long cents = 0;
        for (LineItem item : items) {
            if (appliesTo.isSatisfiedBy(item.product())) {
                long freeUnits = item.quantity() / 2;
                cents = Math.addExact(cents, Math.multiplyExact(item.product().priceCents(), freeUnits));
            }
        }
        return cents == 0 ? List.of() : List.of(new Saving(name, cents));
    }
}

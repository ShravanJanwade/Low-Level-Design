package shoppingcart.discount;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import shoppingcart.model.LineItem;
import shoppingcart.spec.ProductSpec;

/**
 * Mix and match, such as "3 for 2": matching units are grouped from the dearest down, and the
 * cheapest unit of every full group is free, even when the group spans different products.
 */
public final class CheapestFree implements Discount {
    private static final Comparator<LineItem> DEAREST_FIRST =
            Comparator.comparingLong((LineItem item) -> item.product().priceCents()).reversed();

    private final String name;
    private final int groupSize;
    private final ProductSpec appliesTo;

    public CheapestFree(String name, int groupSize, ProductSpec appliesTo) {
        this.name = Objects.requireNonNull(name, "name");
        this.appliesTo = Objects.requireNonNull(appliesTo, "appliesTo");
        if (groupSize < 2) {
            throw new IllegalArgumentException("A group needs at least 2 units, got " + groupSize);
        }
        this.groupSize = groupSize;
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        List<LineItem> matching = new ArrayList<>();
        for (LineItem item : items) {
            if (appliesTo.isSatisfiedBy(item.product())) {
                matching.add(item);
            }
        }
        matching.sort(DEAREST_FIRST);
        long cents = 0;
        long unitsBefore = 0;
        for (LineItem item : matching) {
            long unitsAfter = unitsBefore + item.quantity();
            // Units number 1, 2, 3... from the dearest; every groupSize-th one closes a group and is free.
            long freeUnits = unitsAfter / groupSize - unitsBefore / groupSize;
            cents = Math.addExact(cents, Math.multiplyExact(item.product().priceCents(), freeUnits));
            unitsBefore = unitsAfter;
        }
        return cents == 0 ? List.of() : List.of(new Saving(name, cents));
    }
}

package shoppingcart.discount;

import java.util.ArrayList;
import java.util.List;
import shoppingcart.model.LineItem;

/**
 * Stacks discounts: every saving of every part counts, each worked out on the same lines, but the
 * savings never add up to more than the subtotal. A Discount made of discounts, so stacks nest.
 */
public final class AllOf implements Discount {
    private final List<Discount> parts;

    public AllOf(List<Discount> parts) {
        this.parts = List.copyOf(parts);
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        long room = subtotal(items);
        List<Saving> savings = new ArrayList<>();
        for (Discount part : parts) {
            for (Saving saving : part.savingsOn(items)) {
                if (room == 0) {
                    return List.copyOf(savings);
                }
                long cents = Math.min(saving.cents(), room);
                savings.add(cents == saving.cents() ? saving : new Saving(saving.name(), cents));
                room -= cents;
            }
        }
        return List.copyOf(savings);
    }

    private static long subtotal(List<LineItem> items) {
        long subtotal = 0;
        for (LineItem item : items) {
            subtotal = Math.addExact(subtotal, item.totalCents());
        }
        return subtotal;
    }
}

package shoppingcart.discount;

import java.util.List;
import shoppingcart.model.LineItem;

/**
 * The customer gets whichever choice saves the most; a tie goes to the first one listed. A Discount
 * made of discounts, so a choice can itself be a stack.
 */
public final class BestOf implements Discount {
    private final List<Discount> choices;

    public BestOf(List<Discount> choices) {
        this.choices = List.copyOf(choices);
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        List<Saving> best = List.of();
        long bestCents = 0;
        for (Discount choice : choices) {
            List<Saving> savings = choice.savingsOn(items);
            long cents = total(savings);
            if (cents > bestCents) {
                best = savings;
                bestCents = cents;
            }
        }
        return best;
    }

    private static long total(List<Saving> savings) {
        long total = 0;
        for (Saving saving : savings) {
            total = Math.addExact(total, saving.cents());
        }
        return total;
    }
}

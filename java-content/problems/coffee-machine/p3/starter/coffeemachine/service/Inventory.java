package coffeemachine.service;

import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;
import coffeemachine.model.Ingredient;

/** How much of each ingredient the machine holds. */
public final class Inventory {
    private final Map<Ingredient, Integer> stock = new EnumMap<>(Ingredient.class);

    public void refill(Ingredient ingredient, int amount) {
        Objects.requireNonNull(ingredient, "ingredient");
        if (amount < 1) {
            throw new IllegalArgumentException("A refill must be at least 1, got " + amount);
        }
        stock.merge(ingredient, amount, Integer::sum);
    }

    public int amountOf(Ingredient ingredient) {
        return stock.getOrDefault(ingredient, 0);
    }

    /** How much more of each ingredient these needs call for; empty when the stock covers them all. */
    public Map<Ingredient, Integer> shortfall(Map<Ingredient, Integer> needs) {
        Map<Ingredient, Integer> missing = new EnumMap<>(Ingredient.class);
        needs.forEach((ingredient, amount) -> {
            int missingAmount = amount - amountOf(ingredient);
            if (missingAmount > 0) {
                missing.put(ingredient, missingAmount);
            }
        });
        return missing;
    }

    /** Takes the needs out of the stock. Call it only after shortfall came back empty. */
    public void take(Map<Ingredient, Integer> needs) {
        needs.forEach((ingredient, amount) -> stock.merge(ingredient, -amount, Integer::sum));
    }
}

package coffeemachine.model;

import java.util.EnumSet;
import java.util.Set;

/**
 * How big the cup is. A drink has exactly one size, chosen when the plain drink is made, so the size
 * belongs to the base drink: add-ons stack, and a "large large latte" means nothing.
 */
public enum Size {
    REGULAR("", 0, 2),
    LARGE("Large ", 80, 3);

    private static final Set<Ingredient> LIQUIDS = EnumSet.of(Ingredient.WATER, Ingredient.MILK, Ingredient.OAT_MILK);

    private final String prefix;
    private final long extraCents;
    private final int liquidHalves;

    Size(String prefix, long extraCents, int liquidHalves) {
        this.prefix = prefix;
        this.extraCents = extraCents;
        this.liquidHalves = liquidHalves;
    }

    /** The drink's name in this size, such as "Large Latte". */
    public String nameOf(String recipeName) {
        return prefix + recipeName;
    }

    public long extraCents() {
        return extraCents;
    }

    /** Liquids grow with the cup; coffee and syrups stay as the recipe says. */
    public int scale(Ingredient ingredient, int amount) {
        return LIQUIDS.contains(ingredient) ? amount * liquidHalves / 2 : amount;
    }
}

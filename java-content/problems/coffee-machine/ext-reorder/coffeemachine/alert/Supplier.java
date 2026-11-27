package coffeemachine.alert;

import coffeemachine.model.Ingredient;

/** Whoever delivers stock: a real ordering service in the shop, a list in a test. */
public interface Supplier {
    void order(Ingredient ingredient, int amount);
}

package coffeemachine.model;

import java.util.Map;

/** Something the machine can make: a name, a price in cents, and the ingredients it takes. Leave this file as it is. */
public interface Drink {
    String name();

    long priceCents();

    /** How much of each ingredient this drink takes. Callers cannot change it. */
    Map<Ingredient, Integer> ingredients();
}

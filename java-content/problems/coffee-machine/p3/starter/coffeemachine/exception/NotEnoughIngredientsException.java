package coffeemachine.exception;

import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import coffeemachine.model.Ingredient;

/** Thrown when the stock cannot cover a drink. It says how much of each ingredient is missing. Leave this file as it is. */
public final class NotEnoughIngredientsException extends RuntimeException {
    private final Map<Ingredient, Integer> shortfall;

    public NotEnoughIngredientsException(String drink, Map<Ingredient, Integer> shortfall) {
        super("Not enough for " + drink + ": short of " + describe(shortfall));
        this.shortfall = Map.copyOf(shortfall);
    }

    /** How much more of each ingredient the drink needs. */
    public Map<Ingredient, Integer> shortfall() {
        return shortfall;
    }

    private static String describe(Map<Ingredient, Integer> shortfall) {
        return new TreeMap<>(shortfall).entrySet().stream()
                .map(entry -> entry.getValue() + " " + entry.getKey().unit() + " of " + entry.getKey())
                .collect(Collectors.joining(", "));
    }
}

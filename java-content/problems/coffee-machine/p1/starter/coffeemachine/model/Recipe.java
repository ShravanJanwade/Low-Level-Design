package coffeemachine.model;

import java.util.Map;

/** A drink the machine knows how to make: its name, its price in cents, and how much of each ingredient it takes. */
public final class Recipe {

    private Recipe() {
    }

    /** Starts a recipe with this name. */
    public static Builder builder(String name) {
        throw new UnsupportedOperationException("Part 1: start a builder; refuse a blank name");
    }

    public String name() {
        throw new UnsupportedOperationException("Part 1: return the recipe's name");
    }

    public long priceCents() {
        throw new UnsupportedOperationException("Part 1: return the recipe's price");
    }

    /** How much of each ingredient one drink takes. Callers cannot change it. */
    public Map<Ingredient, Integer> ingredients() {
        throw new UnsupportedOperationException("Part 1: return the ingredients, read-only");
    }

    /** Builds a recipe step by step, then checks it once. */
    public static final class Builder {

        private Builder() {
        }

        public Builder priceCents(long priceCents) {
            throw new UnsupportedOperationException("Part 1: set the price; refuse a negative one");
        }

        public Builder add(Ingredient ingredient, int amount) {
            throw new UnsupportedOperationException("Part 1: add an ingredient; refuse a repeat or an amount below 1");
        }

        public Recipe build() {
            throw new UnsupportedOperationException("Part 1: check the price and ingredients, then build the recipe");
        }
    }
}

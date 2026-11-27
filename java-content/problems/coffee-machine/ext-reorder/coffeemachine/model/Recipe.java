package coffeemachine.model;

import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

/** A drink the machine knows how to make: its name, its price in cents, and how much of each ingredient it takes. */
public final class Recipe {
    private final String name;
    private final long priceCents;
    private final Map<Ingredient, Integer> ingredients;

    private Recipe(Builder builder) {
        this.name = builder.name;
        this.priceCents = builder.priceCents;
        this.ingredients = Collections.unmodifiableMap(new EnumMap<>(builder.ingredients));
    }

    /** Starts a recipe with this name. */
    public static Builder builder(String name) {
        return new Builder(name);
    }

    public String name() {
        return name;
    }

    public long priceCents() {
        return priceCents;
    }

    /** How much of each ingredient one drink takes. Callers cannot change it. */
    public Map<Ingredient, Integer> ingredients() {
        return ingredients;
    }

    /** Builds a recipe step by step, then checks it once. */
    public static final class Builder {
        private static final long NO_PRICE = -1;

        private final String name;
        private final Map<Ingredient, Integer> ingredients = new EnumMap<>(Ingredient.class);
        private long priceCents = NO_PRICE;

        private Builder(String name) {
            Objects.requireNonNull(name, "name");
            if (name.isBlank()) {
                throw new IllegalArgumentException("A recipe needs a name");
            }
            this.name = name;
        }

        public Builder priceCents(long priceCents) {
            if (priceCents < 0) {
                throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
            }
            this.priceCents = priceCents;
            return this;
        }

        public Builder add(Ingredient ingredient, int amount) {
            Objects.requireNonNull(ingredient, "ingredient");
            if (amount < 1) {
                throw new IllegalArgumentException("An amount must be at least 1, got " + amount + " of " + ingredient);
            }
            if (ingredients.putIfAbsent(ingredient, amount) != null) {
                throw new IllegalArgumentException(name + " already lists " + ingredient);
            }
            return this;
        }

        public Recipe build() {
            if (priceCents == NO_PRICE) {
                throw new IllegalArgumentException(name + " needs a price");
            }
            if (ingredients.isEmpty()) {
                throw new IllegalArgumentException(name + " needs at least one ingredient");
            }
            return new Recipe(this);
        }
    }
}

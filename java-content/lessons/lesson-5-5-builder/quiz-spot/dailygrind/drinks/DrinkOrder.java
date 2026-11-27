package dailygrind.drinks;

import java.util.Objects;

/** A drink order meant to be checked in build() and immutable afterwards. */
public final class DrinkOrder {
    private final String drink;
    private final boolean small;
    private int shots;

    private DrinkOrder(Builder builder) {
        this.drink = builder.drink;
        this.small = builder.small;
        this.shots = builder.shots;
    }

    public static Builder builder(String drink) {
        return new Builder(drink);
    }

    public void setShots(int shots) {
        this.shots = shots;
    }

    public String label() {
        return drink + (small ? ", small, " : ", medium, ") + shots + " shots";
    }

    /** Collects the options, then builds the order. */
    public static final class Builder {
        private static final int SMALL_CUP_SHOTS = 2;

        private final String drink;
        private boolean small;
        private int shots = 1;

        private Builder(String drink) {
            this.drink = Objects.requireNonNull(drink, "drink");
        }

        public Builder small() {
            this.small = true;
            return this;
        }

        public Builder shots(int shots) {
            if (small && shots > SMALL_CUP_SHOTS) {
                throw new IllegalArgumentException("a small cup holds at most 2 shots");
            }
            this.shots = shots;
            return this;
        }

        public DrinkOrder build() {
            return new DrinkOrder(this);
        }
    }
}

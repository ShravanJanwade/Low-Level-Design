package dailygrind.drinks;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.StringJoiner;

/** One customized drink. Built step by step through its Builder, and immutable once built. */
public final class DrinkOrder {
    private final String drink;
    private final Size size;
    private final Milk milk;
    private final int shots;
    private final List<String> syrups;
    private final boolean extraHot;
    private final boolean decaf;

    private DrinkOrder(Builder builder) {
        this.drink = builder.drink;
        this.size = builder.size;
        this.milk = builder.milk;
        this.shots = builder.shots;
        this.syrups = List.copyOf(builder.syrups);
        this.extraHot = builder.extraHot;
        this.decaf = builder.decaf;
    }

    public static Builder builder(String drink) {
        return new Builder(drink);
    }

    public String label() {
        StringJoiner parts = new StringJoiner(", ", drink + ": ", "");
        parts.add(size.label()).add(milk.label()).add(shots + (shots == 1 ? " shot" : " shots"));
        syrups.forEach(parts::add);
        if (extraHot) {
            parts.add("extra hot");
        }
        if (decaf) {
            parts.add("decaf");
        }
        return parts.toString();
    }

    /** Collects a drink's options one call at a time, then checks them all in build(). */
    public static final class Builder {
        private final String drink;
        private Size size = Size.MEDIUM;
        private Milk milk = Milk.WHOLE;
        private int shots = 1;
        private final List<String> syrups = new ArrayList<>();
        private boolean extraHot;
        private boolean decaf;

        private Builder(String drink) {
            this.drink = Objects.requireNonNull(drink, "drink");
        }

        public Builder size(Size size) {
            this.size = Objects.requireNonNull(size, "size");
            return this;
        }

        public Builder milk(Milk milk) {
            this.milk = Objects.requireNonNull(milk, "milk");
            return this;
        }

        public Builder shots(int shots) {
            if (shots < 0) {
                throw new IllegalArgumentException("shots must not be negative");
            }
            this.shots = shots;
            return this;
        }

        public Builder syrup(String syrup) {
            syrups.add(Objects.requireNonNull(syrup, "syrup"));
            return this;
        }

        public Builder extraHot() {
            this.extraHot = true;
            return this;
        }

        public Builder decaf() {
            this.decaf = true;
            return this;
        }

        public DrinkOrder build() {
            if (shots > size.maxShots()) {
                throw new IllegalStateException(
                        "a " + size.label() + " cup holds at most " + size.maxShots()
                                + " shots, not " + shots);
            }
            return new DrinkOrder(this);
        }
    }
}

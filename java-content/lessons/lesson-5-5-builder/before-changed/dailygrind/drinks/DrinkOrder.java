package dailygrind.drinks;

import java.util.List;
import java.util.Objects;
import java.util.StringJoiner;

/** One customized drink, made through a chain of ever-longer constructors. */
public final class DrinkOrder {
    private final String drink;
    private final Size size;
    private final Milk milk;
    private final int shots;
    private final List<String> syrups;
    private final boolean extraHot;
    private final boolean decaf;

    public DrinkOrder(String drink) {
        this(drink, Size.MEDIUM);
    }

    public DrinkOrder(String drink, Size size) {
        this(drink, size, Milk.WHOLE);
    }

    public DrinkOrder(String drink, Size size, Milk milk) {
        this(drink, size, milk, 1);
    }

    public DrinkOrder(String drink, Size size, Milk milk, int shots) {
        this(drink, size, milk, shots, List.of());
    }

    public DrinkOrder(String drink, Size size, Milk milk, int shots, List<String> syrups) {
        this(drink, size, milk, shots, syrups, false, false);
    }

    public DrinkOrder(
            String drink,
            Size size,
            Milk milk,
            int shots,
            List<String> syrups,
            boolean extraHot,
            boolean decaf) {
        this.drink = Objects.requireNonNull(drink, "drink");
        this.size = Objects.requireNonNull(size, "size");
        this.milk = Objects.requireNonNull(milk, "milk");
        if (shots < 0 || shots > size.maxShots()) {
            throw new IllegalArgumentException(
                    "a " + size.label() + " cup holds at most " + size.maxShots() + " shots");
        }
        this.shots = shots;
        this.syrups = List.copyOf(syrups);
        this.extraHot = extraHot;
        this.decaf = decaf;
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
}

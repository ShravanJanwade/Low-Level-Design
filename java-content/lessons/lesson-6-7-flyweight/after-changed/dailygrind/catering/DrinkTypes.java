package dailygrind.catering;

import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;

/** The flyweight factory: one shared DrinkType per drink, built the first time someone asks. */
public final class DrinkTypes {
    /** One drink's label icon: a 32 by 64 picture at one byte per pixel. */
    private static final int ICON_BYTES = 2_048;

    private static final Map<String, Long> PRICES = Map.of("Latte", 450L, "Mocha", 475L, "Tea", 300L);
    private static final Map<String, Integer> CALORIES = Map.of("Latte", 190, "Mocha", 290, "Tea", 0);

    private final Map<String, DrinkType> cache = new HashMap<>();

    public DrinkType of(String drink) {
        return cache.computeIfAbsent(drink, DrinkTypes::load);
    }

    /** How many DrinkType objects exist so far. */
    public int size() {
        return cache.size();
    }

    /** Bytes of icon data held by every DrinkType together. */
    public long iconBytes() {
        return cache.values().stream().mapToLong(DrinkType::iconBytes).sum();
    }

    private static DrinkType load(String drink) {
        Long price = PRICES.get(drink);
        if (price == null) {
            throw new IllegalArgumentException("Not on the menu: " + drink);
        }
        byte[] icon = new byte[ICON_BYTES]; // stands in for reading the icon file, once per drink
        Arrays.fill(icon, (byte) drink.charAt(0));
        return new DrinkType(drink, price, icon, CALORIES.get(drink));
    }
}

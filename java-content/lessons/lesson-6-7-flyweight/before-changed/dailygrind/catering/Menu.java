package dailygrind.catering;

import java.util.Arrays;
import java.util.Map;

/** The drinks Daily Grind caters, with their prices and the icons printed on cup labels. */
public final class Menu {
    /** One drink's label icon: a 32 by 64 picture at one byte per pixel. */
    public static final int ICON_BYTES = 2_048;

    private static final Map<String, Long> PRICES = Map.of("Latte", 450L, "Mocha", 475L, "Tea", 300L);
    private static final Map<String, Integer> CALORIES = Map.of("Latte", 190, "Mocha", 290, "Tea", 0);

    private Menu() {}

    public static long priceOf(String drink) {
        Long price = PRICES.get(drink);
        if (price == null) {
            throw new IllegalArgumentException("Not on the menu: " + drink);
        }
        return price;
    }

    public static int caloriesOf(String drink) {
        priceOf(drink); // rejects a drink that is not on the menu
        return CALORIES.get(drink);
    }

    /** Loads a drink's icon. Each call returns a new copy, as reading the file again would. */
    public static byte[] iconOf(String drink) {
        priceOf(drink); // rejects a drink that is not on the menu
        byte[] icon = new byte[ICON_BYTES];
        Arrays.fill(icon, (byte) drink.charAt(0));
        return icon;
    }
}

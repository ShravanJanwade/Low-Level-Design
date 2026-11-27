package dailygrind.drinks;

import java.util.List;

/** Turns a customer's taps on the self-service screen into a drink order. */
public final class Kiosk {
    public DrinkOrder flavoredLatte(Size size, String syrup) {
        return new DrinkOrder("Latte", size, Milk.WHOLE, 1, List.of(syrup));
    }
}

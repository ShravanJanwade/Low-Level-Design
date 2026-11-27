package dailygrind.drinks;

/** Turns a customer's taps on the self-service screen into a drink order. */
public final class Kiosk {
    public DrinkOrder flavoredLatte(Size size, String syrup) {
        return DrinkOrder.builder("Latte").size(size).syrup(syrup).build();
    }
}

package dailygrind.catering;

/** The counter till: rings up one walk-in cup at a time. */
public final class Till {
    public Cup ring(String drink, String customer) {
        return new Cup(drink, Menu.priceOf(drink), Menu.iconOf(drink), Menu.caloriesOf(drink), customer);
    }
}

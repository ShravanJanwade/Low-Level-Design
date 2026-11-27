package dailygrind.preorders;

/** A domain error: the request is fine, but this drink has run out today. */
public final class DrinkSoldOutException extends PreOrderException {
    private final String drink;

    public DrinkSoldOutException(String drink) {
        super(drink + " is sold out today");
        this.drink = drink;
    }

    public String drink() {
        return drink;
    }
}

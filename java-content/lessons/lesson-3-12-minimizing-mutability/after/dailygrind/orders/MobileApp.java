package dailygrind.orders;

/** The mobile app, where customers change how many of a drink they want. */
public final class MobileApp {
    public void changeQuantity(Order order, String drink, int quantity) {
        order.changeQuantity(drink, quantity);
    }
}

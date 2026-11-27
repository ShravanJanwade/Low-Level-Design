package dailygrind.orders;

/** The mobile app, where customers change how many of a drink they want. */
public class MobileApp {
    public void changeQuantity(Order order, String drink, int quantity) {
        for (OrderLine line : order.getLines()) {
            if (line.getDrink().equals(drink)) {
                line.setQuantity(quantity);
            }
        }
    }
}

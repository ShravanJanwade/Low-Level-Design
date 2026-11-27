package dailygrind.orders;

/** The counter till: adds drinks to an order and takes payment, through the order's methods. */
public final class Till {
    public void addDrink(Order order, String drink, int quantity, long unitCents) {
        order.add(new OrderLine(drink, quantity, unitCents));
    }

    public void takePayment(Order order) {
        order.pay();
    }
}

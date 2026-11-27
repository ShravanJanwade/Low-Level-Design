package dailygrind.orders;

/** The counter till: adds drinks to an order and takes payment. */
public class Till {
    public void addDrink(Order order, String drink, int quantity, long unitCents) {
        order.getLines().add(new OrderLine(drink, quantity, unitCents));
    }

    public void takePayment(Order order) {
        order.setStatus(OrderStatus.PAID);
    }
}

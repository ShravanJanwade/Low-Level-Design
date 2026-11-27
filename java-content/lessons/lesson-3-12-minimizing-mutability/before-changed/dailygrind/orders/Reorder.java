package dailygrind.orders;

/** "Order again": starts a new order with copies of a past order's lines. */
public class Reorder {
    public Order repeat(Order past) {
        Order next = new Order();
        for (OrderLine line : past.getLines()) {
            next.getLines().add(new OrderLine(line.getDrink(), line.getQuantity(), line.getUnitCents()));
        }
        return next;
    }
}

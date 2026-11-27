package dailygrind.orders;

/** "Order again": starts a new order with the same lines as a past one. */
public class Reorder {
    public Order repeat(Order past) {
        Order next = new Order();
        next.getLines().addAll(past.getLines());
        return next;
    }
}

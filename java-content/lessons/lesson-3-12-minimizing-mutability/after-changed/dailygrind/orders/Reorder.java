package dailygrind.orders;

/** "Order again": starts a new order with the same lines as a past one. */
public final class Reorder {
    public Order repeat(Order past) {
        Order next = new Order();
        past.lines().forEach(next::add);
        return next;
    }
}

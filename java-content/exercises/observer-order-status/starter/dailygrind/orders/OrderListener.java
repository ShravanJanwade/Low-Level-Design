package dailygrind.orders;

/** Anything that wants to hear when an order's status changes. */
public interface OrderListener {
    /** Called once for each change, after the order already has its new status. */
    void statusChanged(Order order, OrderStatus from, OrderStatus to);
}

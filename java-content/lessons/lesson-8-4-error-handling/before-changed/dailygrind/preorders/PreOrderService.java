package dailygrind.preorders;

import java.time.LocalTime;
import java.util.Set;

/** Takes and hands over pre-orders. Each kind of failure comes back in its own way. */
public class PreOrderService {
    private final PreOrderRepository preOrders;
    private final Set<String> soldOut;

    public PreOrderService(PreOrderRepository preOrders, Set<String> soldOut) {
        this.preOrders = preOrders;
        this.soldOut = soldOut;
    }

    /** Returns the pre-order, or null when the drink is sold out. Throws on a bad request. */
    public PreOrder place(String customer, String drink, LocalTime pickupAt) {
        if (customer.isBlank() || drink.isBlank() || pickupAt.isBefore(LocalTime.of(7, 0)) || pickupAt.isAfter(LocalTime.of(18, 0))) {
            throw new RuntimeException("Bad order");
        }
        if (soldOut.contains(drink)) {
            return null;
        }
        if (preOrders.findByCustomer(customer).size() >= 3) {
            throw new RuntimeException("Too many orders");
        }
        PreOrder preOrder = new PreOrder(preOrders.nextId(), customer, drink, pickupAt);
        preOrders.save(preOrder);
        return preOrder;
    }

    /** Returns the pre-order, or null when there is nothing to collect. */
    public PreOrder collect(String id) {
        PreOrder preOrder = preOrders.findById(id).orElse(null);
        if (preOrder != null) {
            preOrders.delete(id);
        }
        return preOrder;
    }
}

package dailygrind.preorders;

import java.time.LocalTime;
import java.util.Objects;
import java.util.Set;

/** Takes and hands over pre-orders. Every failure is thrown as a PreOrderException with a clear message. */
public final class PreOrderService {
    private static final LocalTime OPENS = LocalTime.of(7, 0);
    private static final LocalTime CLOSES = LocalTime.of(18, 0);
    private static final int MAX_WAITING = 3;

    private final PreOrderRepository preOrders;
    private final Set<String> soldOut;

    public PreOrderService(PreOrderRepository preOrders, Set<String> soldOut) {
        this.preOrders = Objects.requireNonNull(preOrders, "preOrders");
        this.soldOut = Set.copyOf(soldOut);
    }

    public PreOrder place(String customer, String drink, LocalTime pickupAt) {
        validate(customer, drink, pickupAt);
        if (soldOut.contains(drink)) {
            throw new DrinkSoldOutException(drink);
        }
        if (preOrders.findByCustomer(customer).size() >= MAX_WAITING) {
            throw new TooManyPreOrdersException(MAX_WAITING);
        }
        PreOrder preOrder = new PreOrder(preOrders.nextId(), customer, drink, pickupAt);
        preOrders.save(preOrder);
        return preOrder;
    }

    public PreOrder collect(String id) {
        PreOrder preOrder = preOrders.findById(id).orElseThrow(() -> new PreOrderNotFoundException(id));
        preOrders.delete(id);
        return preOrder;
    }

    /** Checks the request alone, before anything else is looked up. */
    private static void validate(String customer, String drink, LocalTime pickupAt) {
        if (customer == null || customer.isBlank()) {
            throw new InvalidPreOrderException("A pre-order needs a name");
        }
        if (drink == null || drink.isBlank()) {
            throw new InvalidPreOrderException("A pre-order needs a drink");
        }
        if (pickupAt == null || pickupAt.isBefore(OPENS) || pickupAt.isAfter(CLOSES)) {
            throw new InvalidPreOrderException("Pickup must be between " + OPENS + " and " + CLOSES + ", got " + pickupAt);
        }
    }
}

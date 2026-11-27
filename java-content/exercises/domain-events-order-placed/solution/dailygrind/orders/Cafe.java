package dailygrind.orders;

/** The composition root: builds the café's objects and wires them. Tests and Main start here. */
public final class Cafe {
    private final EventBus events;
    private final KitchenQueue kitchen;
    private final LoyaltyStamps loyalty;
    private final OrderService orders;

    private Cafe(
            EventBus events, KitchenQueue kitchen, LoyaltyStamps loyalty, OrderService orders) {
        this.events = events;
        this.kitchen = kitchen;
        this.loyalty = loyalty;
        this.orders = orders;
    }

    /** Builds a café that is ready to take orders. */
    public static Cafe open() {
        EventBus events = new EventBus(Cafe::reportFailure);
        KitchenQueue kitchen = new KitchenQueue();
        LoyaltyStamps loyalty = new LoyaltyStamps();
        events.subscribe(OrderPlaced.class, kitchen::onOrderPlaced);
        events.subscribe(OrderPlaced.class, loyalty::onOrderPlaced);
        OrderService orders = new OrderService(events);
        return new Cafe(events, kitchen, loyalty, orders);
    }

    public EventBus events() {
        return events;
    }

    public KitchenQueue kitchen() {
        return kitchen;
    }

    public LoyaltyStamps loyalty() {
        return loyalty;
    }

    public OrderService orders() {
        return orders;
    }

    private static void reportFailure(DomainEvent event, RuntimeException e) {
        System.err.println("A listener failed on " + event + ": " + e);
    }
}

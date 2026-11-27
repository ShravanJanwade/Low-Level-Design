package dailygrind.checkout;

import java.util.Objects;

/** Places orders and makes every fifth drink free. It knows storage only as an OrderRepository. */
public final class OrderService {
    private static final int FREE_EVERY = 5;
    private final OrderRepository repository;

    public OrderService(OrderRepository repository) {
        this.repository = Objects.requireNonNull(repository, "repository");
    }

    public Order placeOrder(String customer, String drink, long priceCents) {
        int earlier = repository.findByCustomer(customer).size();
        long price = (earlier + 1) % FREE_EVERY == 0 ? 0 : priceCents;
        Order order = new Order(customer, drink, price);
        repository.save(order);
        return order;
    }

    public long totalSpentBy(String customer) {
        long total = 0;
        for (Order order : repository.findByCustomer(customer)) {
            total += order.priceCents();
        }
        return total;
    }
}

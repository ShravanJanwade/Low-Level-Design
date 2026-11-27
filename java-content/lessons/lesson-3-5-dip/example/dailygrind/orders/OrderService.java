package dailygrind.orders;

import java.util.Objects;

/** Places café orders. It knows the ordering rules, and storage only as an OrderRepository. */
public class OrderService {
    private final OrderRepository repository;
    private int nextNumber = 1;

    public OrderService(OrderRepository repository) {
        this.repository = Objects.requireNonNull(repository, "repository");
    }

    public String placeOrder(String drink, long priceCents) {
        if (priceCents <= 0) {
            throw new IllegalArgumentException("A drink must cost something");
        }
        String id = "A-" + nextNumber++;
        repository.save(new Order(id, drink, priceCents));
        return id;
    }
}

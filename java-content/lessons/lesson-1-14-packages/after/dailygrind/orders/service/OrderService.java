package dailygrind.orders.service;

import dailygrind.orders.exception.OrderNotFoundException;
import dailygrind.orders.model.Order;
import dailygrind.orders.repository.OrderRepository;
import dailygrind.orders.strategy.PricingStrategy;
import java.util.Objects;

/** The use cases: place an order and find one. It coordinates; the rules live elsewhere. */
public final class OrderService {
    private final OrderRepository repository;
    private final PricingStrategy pricing;
    private final OrderNumbers numbers = new OrderNumbers();

    public OrderService(OrderRepository repository, PricingStrategy pricing) {
        this.repository = Objects.requireNonNull(repository, "repository");
        this.pricing = Objects.requireNonNull(pricing, "pricing");
    }

    public Order place(String drink, long subtotalCents) {
        Order order = new Order(numbers.next(), drink, pricing.apply(subtotalCents));
        repository.save(order);
        return order;
    }

    public Order find(String id) {
        return repository.findById(id).orElseThrow(() -> new OrderNotFoundException(id));
    }
}

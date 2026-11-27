package dailygrind.cafe.service;

import dailygrind.cafe.exception.OrderNotFoundException;
import dailygrind.cafe.model.Order;
import dailygrind.cafe.repository.OrderRepository;
import dailygrind.cafe.strategy.PricingStrategy;
import java.util.Objects;

/** The use cases: place an order and find one. */
public final class OrderService {
    private final OrderRepository repository;
    private final PricingStrategy pricing;
    private int lastNumber;

    public OrderService(OrderRepository repository, PricingStrategy pricing) {
        this.repository = Objects.requireNonNull(repository, "repository");
        this.pricing = Objects.requireNonNull(pricing, "pricing");
    }

    public Order place(String drink, long subtotalCents) {
        lastNumber++;
        Order order = new Order("A-" + lastNumber, drink, pricing.apply(subtotalCents));
        repository.save(order);
        return order;
    }

    public Order find(String id) {
        return repository.findById(id).orElseThrow(() -> new OrderNotFoundException(id));
    }
}

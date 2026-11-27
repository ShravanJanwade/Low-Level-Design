package dailygrind.cafe;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** The whole café app in one file, the way a single-file interview editor forced it. */
public class Main {
    public static void main(String[] args) {
        OrderService service = CafeApp.start();
        Order order = service.place("latte", 500);
        System.out.println(order.id() + " costs " + order.totalCents());
        try {
            service.find("A-99");
        } catch (OrderNotFoundException e) {
            System.out.println(e.getMessage());
        }
    }
}

/** Builds the app: it picks the repository and the pricing rule. */
final class CafeApp {
    private CafeApp() {}

    static OrderService start() {
        return new OrderService(new InMemoryOrderRepository(), new LoyaltyPricing());
    }
}

/** One placed order: its number, the drink and what the customer pays. */
record Order(String id, String drink, long totalCents) {
    Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(drink, "drink");
    }
}

/** Stores orders and finds them by id. */
interface OrderRepository {
    void save(Order order);

    Optional<Order> findById(String id);
}

/** Keeps orders in a map. */
final class InMemoryOrderRepository implements OrderRepository {
    private final Map<String, Order> orders = new HashMap<>();

    @Override
    public void save(Order order) {
        orders.put(order.id(), order);
    }

    @Override
    public Optional<Order> findById(String id) {
        return Optional.ofNullable(orders.get(id));
    }
}

/** A rule that turns a subtotal into the price the customer pays. */
interface PricingStrategy {
    long apply(long subtotalCents);
}

/** Loyalty members get 10% off. */
final class LoyaltyPricing implements PricingStrategy {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents * 90 / 100;
    }
}

/** Thrown when no order has the given id. */
final class OrderNotFoundException extends RuntimeException {
    OrderNotFoundException(String id) {
        super("No order " + id);
    }
}

/** The use cases: place an order and find one. */
final class OrderService {
    private final OrderRepository repository;
    private final PricingStrategy pricing;
    private int lastNumber;

    OrderService(OrderRepository repository, PricingStrategy pricing) {
        this.repository = Objects.requireNonNull(repository, "repository");
        this.pricing = Objects.requireNonNull(pricing, "pricing");
    }

    Order place(String drink, long subtotalCents) {
        lastNumber++;
        Order order = new Order("A-" + lastNumber, drink, pricing.apply(subtotalCents));
        repository.save(order);
        return order;
    }

    Order find(String id) {
        return repository.findById(id).orElseThrow(() -> new OrderNotFoundException(id));
    }
}

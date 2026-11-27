package dailygrind.orders;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Daily Grind's prototype: every class of the app in one file. */
public class Main {
    public static void main(String[] args) {
        OrderService service = new OrderService(new InMemoryOrderRepository(), new HappyHourPricing());
        Order order = service.place("latte", 450);
        System.out.println(order.id() + " costs " + order.totalCents());
        System.out.println(service.find(order.id()).drink());
        try {
            service.find("A-99");
        } catch (OrderNotFoundException e) {
            System.out.println(e.getMessage());
        }
    }
}

record Order(String id, String drink, long totalCents) {}

interface OrderRepository {
    void save(Order order);

    Optional<Order> findById(String id);
}

class InMemoryOrderRepository implements OrderRepository {
    private final Map<String, Order> orders = new HashMap<>();

    public void save(Order order) {
        orders.put(order.id(), order);
    }

    public Optional<Order> findById(String id) {
        return Optional.ofNullable(orders.get(id));
    }
}

interface PricingStrategy {
    long apply(long subtotalCents);
}

class HappyHourPricing implements PricingStrategy {
    public long apply(long subtotalCents) {
        return subtotalCents * 80 / 100;
    }
}

class StudentPricing implements PricingStrategy {
    public long apply(long subtotalCents) {
        return Math.max(subtotalCents - 100, 0);
    }
}

class OrderNotFoundException extends RuntimeException {
    OrderNotFoundException(String id) {
        super("No order " + id);
    }
}

class OrderService {
    private final OrderRepository repository;
    private final PricingStrategy pricing;
    private int lastNumber;

    OrderService(OrderRepository repository, PricingStrategy pricing) {
        this.repository = repository;
        this.pricing = pricing;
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

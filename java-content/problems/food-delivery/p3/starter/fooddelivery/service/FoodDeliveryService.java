package fooddelivery.service;

import fooddelivery.exception.OrderNotFoundException;
import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.OrderLine;
import fooddelivery.model.OrderStatus;
import fooddelivery.model.Restaurant;
import fooddelivery.search.Specification;
import fooddelivery.strategy.AssignmentStrategy;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * The one class the app calls, a facade over the catalog, the orders and the listeners: it finds
 * restaurants, takes orders, moves them through their lifecycle and tells listeners about each step.
 */
public final class FoodDeliveryService {
    private final Catalog catalog;
    private final Map<String, Order> orders = new HashMap<>();
    private final List<OrderListener> listeners = new ArrayList<>();
    private long nextOrderNumber = 1;

    public FoodDeliveryService(List<Restaurant> restaurants) {
        this.catalog = new Catalog(restaurants);
    }

    /** Part 3: the app with its delivery partners and the rule that assigns them. It replaces the constructor above. */
    public FoodDeliveryService(List<Restaurant> restaurants, List<DeliveryPartner> partners, AssignmentStrategy assignment) {
        throw new UnsupportedOperationException("Part 3: remember the partners and the assignment rule, and guard the service");
    }

    /** Part 3: gives an ACCEPTED or READY order a free partner, chosen by the assignment strategy. */
    public Order assignPartner(String orderId) {
        throw new UnsupportedOperationException("Part 3: choose a free partner and record the assignment as one step");
    }

    /** Part 3: the partners not carrying an open order, by id. */
    public List<DeliveryPartner> freePartners() {
        throw new UnsupportedOperationException("Part 3: list the partners with no open order");
    }

    /** Every restaurant the rule matches: best rated first, then by name. */
    public List<Restaurant> search(Specification<Restaurant> specification) {
        return catalog.search(specification);
    }

    /** The restaurant's menu, in the order it is printed. */
    public List<MenuItem> menu(String restaurantId) {
        return catalog.restaurant(restaurantId).menu();
    }

    /** Places an order for the dishes and quantities given, from one restaurant, and tells the listeners. */
    public Order placeOrder(String customer, String restaurantId, Map<String, Integer> quantities) {
        requireCustomer(customer);
        Restaurant restaurant = catalog.restaurant(restaurantId);
        List<OrderLine> lines = lines(restaurant, quantities);
        Order order = new Order("O" + nextOrderNumber++, customer, restaurant.id(), lines);
        orders.put(order.id(), order);
        tellListeners(order);
        return order;
    }

    public Optional<Order> findOrder(String orderId) {
        return Optional.ofNullable(orders.get(Objects.requireNonNull(orderId, "orderId")));
    }

    /** Tells the listener about every new order and every change, after the change. */
    public void addListener(OrderListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    public Order accept(String orderId) {
        return move(orderId, OrderStatus.ACCEPTED);
    }

    public Order markReady(String orderId) {
        return move(orderId, OrderStatus.READY);
    }

    public Order pickUp(String orderId) {
        return move(orderId, OrderStatus.PICKED_UP);
    }

    public Order deliver(String orderId) {
        return move(orderId, OrderStatus.DELIVERED);
    }

    public Order cancel(String orderId) {
        return move(orderId, OrderStatus.CANCELLED);
    }

    /** One step of the lifecycle: refused unless the current status allows it, then told to every listener. */
    private Order move(String orderId, OrderStatus next) {
        Order order = findOrder(orderId).orElseThrow(() -> new OrderNotFoundException(orderId));
        if (!order.status().canMoveTo(next)) {
            throw new IllegalStateException("Order " + orderId + " is " + order.status() + ", so it cannot become " + next);
        }
        Order moved = order.withStatus(next);
        orders.put(orderId, moved);
        tellListeners(moved);
        return moved;
    }

    /** Calls every listener in the order they were added. A listener that fails stops neither the others nor the change. */
    private void tellListeners(Order order) {
        for (OrderListener listener : listeners) {
            try {
                listener.orderChanged(order);
            } catch (RuntimeException ignored) {
                // The change has happened; one broken screen must not hide it from the others.
            }
        }
    }

    /** One line per dish asked for, in menu order, after checking every dish and quantity. */
    private static List<OrderLine> lines(Restaurant restaurant, Map<String, Integer> quantities) {
        Objects.requireNonNull(quantities, "quantities");
        if (quantities.isEmpty()) {
            throw new IllegalArgumentException("An order needs at least one dish");
        }
        for (String itemId : quantities.keySet()) {
            if (restaurant.item(itemId).isEmpty()) {
                throw new IllegalArgumentException(restaurant.name() + " does not serve " + itemId);
            }
        }
        List<OrderLine> lines = new ArrayList<>();
        for (MenuItem item : restaurant.menu()) {
            Integer quantity = quantities.get(item.id());
            if (quantity != null) {
                lines.add(new OrderLine(item.id(), item.name(), quantity, item.priceCents()));
            }
        }
        return lines;
    }

    private static void requireCustomer(String customer) {
        Objects.requireNonNull(customer, "customer");
        if (customer.isBlank()) {
            throw new IllegalArgumentException("An order needs the customer's name");
        }
    }
}

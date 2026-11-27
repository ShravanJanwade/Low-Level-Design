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
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * The one class the app calls, a facade over the catalog, the orders, the dispatcher and the
 * listeners. One lock keeps orders and partners consistent; listeners hear about changes after it is released.
 */
public final class FoodDeliveryService {
    private final Object lock = new Object();
    private final Catalog catalog; // never changes after construction
    private final Dispatcher dispatcher; // guarded by lock
    private final Map<String, Order> orders = new HashMap<>(); // guarded by lock
    private final List<OrderListener> listeners = new CopyOnWriteArrayList<>();
    private long nextOrderNumber = 1; // guarded by lock

    public FoodDeliveryService(List<Restaurant> restaurants, List<DeliveryPartner> partners, AssignmentStrategy assignment) {
        this.catalog = new Catalog(restaurants);
        this.dispatcher = new Dispatcher(partners, assignment);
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
        Order order;
        synchronized (lock) {
            order = new Order("O" + nextOrderNumber++, customer, restaurant.id(), lines);
            orders.put(order.id(), order);
        }
        tellListeners(order);
        return order;
    }

    public Optional<Order> findOrder(String orderId) {
        Objects.requireNonNull(orderId, "orderId");
        synchronized (lock) {
            return Optional.ofNullable(orders.get(orderId));
        }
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

    /** Gives an ACCEPTED or READY order a free partner. Choosing and recording happen as one step. */
    public Order assignPartner(String orderId) {
        Order assigned;
        synchronized (lock) {
            Order order = find(orderId);
            if (order.status() != OrderStatus.ACCEPTED && order.status() != OrderStatus.READY) {
                throw new IllegalStateException("Order " + orderId + " is " + order.status() + ", so it cannot get a partner");
            }
            if (order.partner().isPresent()) {
                throw new IllegalStateException("Order " + orderId + " already has a partner, " + order.partnerId());
            }
            DeliveryPartner partner = dispatcher.assign(order, catalog.restaurant(order.restaurantId()));
            assigned = save(order.withPartner(partner.id()));
        }
        tellListeners(assigned);
        return assigned;
    }

    /** The partners not carrying an open order, by id. */
    public List<DeliveryPartner> freePartners() {
        synchronized (lock) {
            return dispatcher.freePartners();
        }
    }

    /** One step of the lifecycle under the lock; a finished or cancelled order frees its partner. */
    private Order move(String orderId, OrderStatus next) {
        Order moved;
        synchronized (lock) {
            Order order = find(orderId);
            if (!order.status().canMoveTo(next)) {
                throw new IllegalStateException("Order " + orderId + " is " + order.status() + ", so it cannot become " + next);
            }
            if (next == OrderStatus.PICKED_UP && order.partner().isEmpty()) {
                throw new IllegalStateException("Order " + orderId + " has no delivery partner yet");
            }
            moved = save(order.withStatus(next));
            if (next == OrderStatus.DELIVERED || next == OrderStatus.CANCELLED) {
                order.partner().ifPresent(dispatcher::release);
            }
        }
        tellListeners(moved);
        return moved;
    }

    /** Calls every listener, in the order they were added, outside the lock. A failing listener stops nothing. */
    private void tellListeners(Order order) {
        for (OrderListener listener : listeners) {
            try {
                listener.orderChanged(order);
            } catch (RuntimeException ignored) {
                // The change has happened; one broken screen must not hide it from the others.
            }
        }
    }

    /** The order with this id. Caller holds lock. */
    private Order find(String orderId) {
        Order order = orders.get(Objects.requireNonNull(orderId, "orderId"));
        if (order == null) {
            throw new OrderNotFoundException(orderId);
        }
        return order;
    }

    /** Stores the new version of an order. Caller holds lock. */
    private Order save(Order order) {
        orders.put(order.id(), order);
        return order;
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

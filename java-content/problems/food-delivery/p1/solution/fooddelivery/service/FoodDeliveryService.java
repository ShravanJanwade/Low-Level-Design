package fooddelivery.service;

import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.OrderLine;
import fooddelivery.model.Restaurant;
import fooddelivery.search.Specification;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** The one class the app calls: it finds restaurants, shows menus and takes orders. */
public final class FoodDeliveryService {
    private final Catalog catalog;
    private final Map<String, Order> orders = new HashMap<>();
    private long nextOrderNumber = 1;

    public FoodDeliveryService(List<Restaurant> restaurants) {
        this.catalog = new Catalog(restaurants);
    }

    /** Every restaurant the rule matches: best rated first, then by name. */
    public List<Restaurant> search(Specification<Restaurant> specification) {
        return catalog.search(specification);
    }

    /** The restaurant's menu, in the order it is printed. */
    public List<MenuItem> menu(String restaurantId) {
        return catalog.restaurant(restaurantId).menu();
    }

    /** Places an order for the dishes and quantities given, from one restaurant. */
    public Order placeOrder(String customer, String restaurantId, Map<String, Integer> quantities) {
        requireCustomer(customer);
        Restaurant restaurant = catalog.restaurant(restaurantId);
        List<OrderLine> lines = lines(restaurant, quantities);
        Order order = new Order("O" + nextOrderNumber++, customer, restaurant.id(), lines);
        orders.put(order.id(), order);
        return order;
    }

    public Optional<Order> findOrder(String orderId) {
        return Optional.ofNullable(orders.get(Objects.requireNonNull(orderId, "orderId")));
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

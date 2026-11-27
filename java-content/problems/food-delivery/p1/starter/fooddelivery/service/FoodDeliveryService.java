package fooddelivery.service;

import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import fooddelivery.search.Specification;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** The one class the app calls: it finds restaurants, shows menus and takes orders. */
public final class FoodDeliveryService {

    public FoodDeliveryService(List<Restaurant> restaurants) {
        throw new UnsupportedOperationException("Part 1: remember the restaurants by id");
    }

    /** Every restaurant the rule matches: best rated first, then by name. */
    public List<Restaurant> search(Specification<Restaurant> specification) {
        throw new UnsupportedOperationException("Part 1: filter the restaurants with the rule, then sort them");
    }

    /** The restaurant's menu, in the order it is printed. */
    public List<MenuItem> menu(String restaurantId) {
        throw new UnsupportedOperationException("Part 1: look the restaurant up and return its menu");
    }

    /** Places an order for the dishes and quantities given, from one restaurant. */
    public Order placeOrder(String customer, String restaurantId, Map<String, Integer> quantities) {
        throw new UnsupportedOperationException("Part 1: check every dish, build the lines in menu order, then record the order");
    }

    public Optional<Order> findOrder(String orderId) {
        throw new UnsupportedOperationException("Part 1: look the order up by its id");
    }
}

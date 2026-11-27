package fooddelivery.service;

import fooddelivery.exception.RestaurantNotFoundException;
import fooddelivery.model.Restaurant;
import fooddelivery.search.Specification;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** The restaurants on the app, found by id or by any search rule. */
final class Catalog {
    private static final Comparator<Restaurant> BEST_FIRST = Comparator.comparingInt(Restaurant::ratingTenths)
            .reversed()
            .thenComparing(Restaurant::name)
            .thenComparing(Restaurant::id);

    private final Map<String, Restaurant> restaurants = new LinkedHashMap<>();

    Catalog(List<Restaurant> restaurants) {
        for (Restaurant restaurant : Objects.requireNonNull(restaurants, "restaurants")) {
            if (this.restaurants.putIfAbsent(restaurant.id(), restaurant) != null) {
                throw new IllegalArgumentException("Restaurant " + restaurant.id() + " is listed twice");
            }
        }
    }

    Restaurant restaurant(String restaurantId) {
        Restaurant restaurant = restaurants.get(Objects.requireNonNull(restaurantId, "restaurantId"));
        if (restaurant == null) {
            throw new RestaurantNotFoundException(restaurantId);
        }
        return restaurant;
    }

    /** Every restaurant the rule matches: best rated first, then by name. */
    List<Restaurant> search(Specification<Restaurant> specification) {
        Objects.requireNonNull(specification, "specification");
        return restaurants.values().stream().filter(specification::isSatisfiedBy).sorted(BEST_FIRST).toList();
    }
}

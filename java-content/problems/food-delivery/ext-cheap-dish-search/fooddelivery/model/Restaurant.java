package fooddelivery.model;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/**
 * A restaurant on the app: its cuisine, the zone of the city it is in, its rating in tenths of a
 * star (46 is 4.6), how many minutes it takes to deliver, and its menu in the order it is printed.
 */
public record Restaurant(
        String id, String name, String cuisine, String zone, int ratingTenths, int deliveryMinutes, List<MenuItem> menu) {
    private static final int MAX_RATING_TENTHS = 50;

    public Restaurant {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(cuisine, "cuisine");
        Objects.requireNonNull(zone, "zone");
        if (ratingTenths < 0 || ratingTenths > MAX_RATING_TENTHS) {
            throw new IllegalArgumentException("A rating runs from 0 to 50 tenths of a star, got " + ratingTenths);
        }
        if (deliveryMinutes < 1) {
            throw new IllegalArgumentException("Delivery takes at least a minute, got " + deliveryMinutes);
        }
        menu = List.copyOf(menu);
        Set<String> ids = new HashSet<>();
        for (MenuItem item : menu) {
            if (!ids.add(item.id())) {
                throw new IllegalArgumentException("Menu item " + item.id() + " is listed twice at " + name);
            }
        }
    }

    /** The menu item with this id, if the restaurant serves it. */
    public Optional<MenuItem> item(String itemId) {
        return menu.stream().filter(item -> item.id().equals(itemId)).findFirst();
    }
}

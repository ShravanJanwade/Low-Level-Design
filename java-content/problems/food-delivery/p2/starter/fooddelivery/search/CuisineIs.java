package fooddelivery.search;

import fooddelivery.model.Restaurant;
import java.util.Objects;

/** Matches restaurants of one cuisine, ignoring case. */
public final class CuisineIs implements Specification<Restaurant> {
    private final String cuisine;

    public CuisineIs(String cuisine) {
        Objects.requireNonNull(cuisine, "cuisine");
        if (cuisine.isBlank()) {
            throw new IllegalArgumentException("Name a cuisine to search for");
        }
        this.cuisine = cuisine;
    }

    @Override
    public boolean isSatisfiedBy(Restaurant restaurant) {
        return restaurant.cuisine().equalsIgnoreCase(cuisine);
    }
}

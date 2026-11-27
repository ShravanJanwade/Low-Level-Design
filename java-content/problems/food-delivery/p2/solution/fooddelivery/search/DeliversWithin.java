package fooddelivery.search;

import fooddelivery.model.Restaurant;

/** Matches restaurants that deliver within so many minutes. */
public final class DeliversWithin implements Specification<Restaurant> {
    private final int minutes;

    public DeliversWithin(int minutes) {
        if (minutes < 1) {
            throw new IllegalArgumentException("Search for at least one minute, got " + minutes);
        }
        this.minutes = minutes;
    }

    @Override
    public boolean isSatisfiedBy(Restaurant restaurant) {
        return restaurant.deliveryMinutes() <= minutes;
    }
}

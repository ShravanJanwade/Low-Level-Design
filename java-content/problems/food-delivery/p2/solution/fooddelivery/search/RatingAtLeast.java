package fooddelivery.search;

import fooddelivery.model.Restaurant;

/** Matches restaurants rated at least so many tenths of a star. */
public final class RatingAtLeast implements Specification<Restaurant> {
    private static final int MAX_RATING_TENTHS = 50;

    private final int ratingTenths;

    public RatingAtLeast(int ratingTenths) {
        if (ratingTenths < 0 || ratingTenths > MAX_RATING_TENTHS) {
            throw new IllegalArgumentException("A rating runs from 0 to 50 tenths of a star, got " + ratingTenths);
        }
        this.ratingTenths = ratingTenths;
    }

    @Override
    public boolean isSatisfiedBy(Restaurant restaurant) {
        return restaurant.ratingTenths() >= ratingTenths;
    }
}

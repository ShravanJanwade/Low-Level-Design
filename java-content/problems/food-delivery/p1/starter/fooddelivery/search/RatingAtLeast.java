package fooddelivery.search;

import fooddelivery.model.Restaurant;

/** Matches restaurants rated at least so many tenths of a star. */
public final class RatingAtLeast implements Specification<Restaurant> {

    public RatingAtLeast(int ratingTenths) {
        throw new UnsupportedOperationException("Part 1: keep the rating, from 0 to 50 tenths");
    }

    @Override
    public boolean isSatisfiedBy(Restaurant restaurant) {
        throw new UnsupportedOperationException("Part 1: compare the restaurant's rating");
    }
}

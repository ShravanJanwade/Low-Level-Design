package fooddelivery.search;

import fooddelivery.model.Restaurant;

/** Matches restaurants that deliver within so many minutes. */
public final class DeliversWithin implements Specification<Restaurant> {

    public DeliversWithin(int minutes) {
        throw new UnsupportedOperationException("Part 1: keep the minutes, at least one");
    }

    @Override
    public boolean isSatisfiedBy(Restaurant restaurant) {
        throw new UnsupportedOperationException("Part 1: compare the restaurant's delivery time");
    }
}

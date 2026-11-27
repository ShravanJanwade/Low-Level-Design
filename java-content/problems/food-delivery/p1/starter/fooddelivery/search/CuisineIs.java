package fooddelivery.search;

import fooddelivery.model.Restaurant;

/** Matches restaurants of one cuisine, ignoring case. */
public final class CuisineIs implements Specification<Restaurant> {

    public CuisineIs(String cuisine) {
        throw new UnsupportedOperationException("Part 1: keep the cuisine, and refuse a blank one");
    }

    @Override
    public boolean isSatisfiedBy(Restaurant restaurant) {
        throw new UnsupportedOperationException("Part 1: compare the cuisines, ignoring case");
    }
}

package fooddelivery.search;

import fooddelivery.model.Restaurant;

/** Matches restaurants with at least one dish priced under a limit, in cents. */
public final class HasDishUnder implements Specification<Restaurant> {
    private final long limitCents;

    public HasDishUnder(long limitCents) {
        if (limitCents < 1) {
            throw new IllegalArgumentException("Search for a price of at least one cent, got " + limitCents);
        }
        this.limitCents = limitCents;
    }

    @Override
    public boolean isSatisfiedBy(Restaurant restaurant) {
        return restaurant.menu().stream().anyMatch(item -> item.priceCents() < limitCents);
    }
}

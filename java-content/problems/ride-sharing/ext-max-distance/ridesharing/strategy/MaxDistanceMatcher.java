package ridesharing.strategy;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import ridesharing.model.Driver;
import ridesharing.model.Location;

/** Offers a ride only to drivers within a set number of blocks of the pickup, then lets another matcher choose. */
public final class MaxDistanceMatcher implements MatchingStrategy {
    private final MatchingStrategy inner;
    private final int maxBlocks;

    public MaxDistanceMatcher(MatchingStrategy inner, int maxBlocks) {
        this.inner = Objects.requireNonNull(inner, "inner");
        if (maxBlocks < 0) {
            throw new IllegalArgumentException("A pickup distance cannot be negative, got " + maxBlocks);
        }
        this.maxBlocks = maxBlocks;
    }

    @Override
    public Optional<Driver> match(Location pickup, List<Driver> freeDrivers) {
        Objects.requireNonNull(pickup, "pickup");
        List<Driver> nearby = freeDrivers.stream()
                .filter(driver -> driver.location().distanceTo(pickup) <= maxBlocks)
                .toList();
        return inner.match(pickup, nearby);
    }
}

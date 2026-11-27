package ridesharing.strategy;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import ridesharing.model.Driver;
import ridesharing.model.Location;

/** Matches the free driver closest to the pickup in blocks; a tie goes to the driver whose id comes first. */
public final class NearestDriverMatcher implements MatchingStrategy {
    @Override
    public Optional<Driver> match(Location pickup, List<Driver> freeDrivers) {
        Objects.requireNonNull(pickup, "pickup");
        Comparator<Driver> nearestFirst = Comparator
                .comparingInt((Driver driver) -> driver.location().distanceTo(pickup))
                .thenComparing(Driver::id);
        return freeDrivers.stream().min(nearestFirst);
    }
}

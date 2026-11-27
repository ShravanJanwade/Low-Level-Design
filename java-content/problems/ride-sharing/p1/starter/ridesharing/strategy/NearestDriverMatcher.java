package ridesharing.strategy;

import java.util.List;
import java.util.Optional;
import ridesharing.model.Driver;
import ridesharing.model.Location;

/** Matches the free driver closest to the pickup in blocks; a tie goes to the driver whose id comes first. */
public final class NearestDriverMatcher implements MatchingStrategy {
    @Override
    public Optional<Driver> match(Location pickup, List<Driver> freeDrivers) {
        throw new UnsupportedOperationException(
                "Part 1: pick the free driver nearest the pickup, breaking ties by driver id");
    }
}

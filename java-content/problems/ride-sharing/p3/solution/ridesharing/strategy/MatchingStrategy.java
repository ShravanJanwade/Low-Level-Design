package ridesharing.strategy;

import java.util.List;
import java.util.Optional;
import ridesharing.model.Driver;
import ridesharing.model.Location;

/** Chooses which free driver takes a ride. Leave this file as it is. */
public interface MatchingStrategy {
    /**
     * Picks one of the free drivers for a rider waiting at the pickup point, or returns empty when
     * none of them should take the ride.
     */
    Optional<Driver> match(Location pickup, List<Driver> freeDrivers);
}

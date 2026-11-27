package ridesharing.service;

import ridesharing.model.Location;
import ridesharing.model.Trip;
import ridesharing.strategy.MatchingStrategy;

/** Matches riders with free drivers: the matching strategy picks a driver, and the service claims them. */
public final class RideService {

    public RideService(MatchingStrategy matcher) {
        throw new UnsupportedOperationException("Part 1: keep the matching strategy and start with no drivers");
    }

    /** Registers a driver who is free at the given location. */
    public void addDriver(String driverId, Location location) {
        throw new UnsupportedOperationException("Part 1: register a free driver at this location");
    }

    /** Moves a registered driver to the location they just reported. */
    public void updateLocation(String driverId, Location location) {
        throw new UnsupportedOperationException("Part 1: move the driver to the location they reported");
    }

    /** Matches the rider with the free driver the matcher picks, and opens their trip. */
    public Trip requestRide(String riderId, Location pickup, Location dropoff) {
        throw new UnsupportedOperationException(
                "Part 1: ask the matcher for one of the free drivers and open trip T1, T2 and so on");
    }

    /** How many registered drivers have no open trip right now. */
    public int availableDriverCount() {
        throw new UnsupportedOperationException("Part 1: count the drivers with no open trip");
    }
}

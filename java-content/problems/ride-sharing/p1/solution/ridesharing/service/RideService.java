package ridesharing.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import ridesharing.exception.DriverNotFoundException;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.exception.RiderAlreadyOnTripException;
import ridesharing.model.Driver;
import ridesharing.model.Location;
import ridesharing.model.Trip;
import ridesharing.strategy.MatchingStrategy;

/** Matches riders with free drivers: the matching strategy picks a driver, and the service claims them. */
public final class RideService {
    private final MatchingStrategy matcher;
    private final Map<String, Location> locationByDriver = new LinkedHashMap<>();
    private final Set<String> busyDrivers = new HashSet<>(); // ids of drivers on an open trip
    private final Set<String> ridersOnTrip = new HashSet<>(); // ids of riders with an open trip
    private long nextTripNumber = 1;

    public RideService(MatchingStrategy matcher) {
        this.matcher = Objects.requireNonNull(matcher, "matcher");
    }

    /** Registers a driver who is free at the given location. */
    public void addDriver(String driverId, Location location) {
        Objects.requireNonNull(driverId, "driverId");
        Objects.requireNonNull(location, "location");
        if (locationByDriver.containsKey(driverId)) {
            throw new IllegalArgumentException("Driver " + driverId + " is already registered");
        }
        locationByDriver.put(driverId, location);
    }

    /** Moves a registered driver to the location they just reported. */
    public void updateLocation(String driverId, Location location) {
        Objects.requireNonNull(driverId, "driverId");
        Objects.requireNonNull(location, "location");
        if (!locationByDriver.containsKey(driverId)) {
            throw new DriverNotFoundException(driverId);
        }
        locationByDriver.put(driverId, location);
    }

    /** Matches the rider with the free driver the matcher picks, and opens their trip. */
    public Trip requestRide(String riderId, Location pickup, Location dropoff) {
        checkRide(riderId, pickup, dropoff);
        if (ridersOnTrip.contains(riderId)) {
            throw new RiderAlreadyOnTripException(riderId);
        }
        Driver driver = chooseDriver(riderId, pickup, freeDrivers());
        Trip trip = new Trip("T" + nextTripNumber++, riderId, driver.id(), pickup, dropoff);
        busyDrivers.add(driver.id());
        ridersOnTrip.add(riderId);
        return trip;
    }

    /** How many registered drivers have no open trip right now. */
    public int availableDriverCount() {
        return locationByDriver.size() - busyDrivers.size();
    }

    private static void checkRide(String riderId, Location pickup, Location dropoff) {
        Objects.requireNonNull(riderId, "riderId");
        Objects.requireNonNull(pickup, "pickup");
        Objects.requireNonNull(dropoff, "dropoff");
        if (pickup.equals(dropoff)) {
            throw new IllegalArgumentException("A ride needs a drop-off away from the pickup " + pickup);
        }
    }

    /** Asks the matcher to pick one of the free drivers, and checks that it did. */
    private Driver chooseDriver(String riderId, Location pickup, List<Driver> free) {
        Driver driver = matcher.match(pickup, free)
                .orElseThrow(() -> new NoDriverAvailableException(riderId));
        if (!free.contains(driver)) {
            throw new IllegalStateException("The matcher chose " + driver.id() + ", who is not free");
        }
        return driver;
    }

    /** Every driver with no open trip, at their latest location, in the order they were added. */
    private List<Driver> freeDrivers() {
        List<Driver> free = new ArrayList<>();
        locationByDriver.forEach((driverId, location) -> {
            if (!busyDrivers.contains(driverId)) {
                free.add(new Driver(driverId, location));
            }
        });
        return List.copyOf(free);
    }
}

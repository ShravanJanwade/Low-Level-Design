package ridesharing.service;

import java.time.Clock;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import ridesharing.exception.DriverNotFoundException;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.exception.RiderAlreadyOnTripException;
import ridesharing.exception.TripNotFoundException;
import ridesharing.model.Driver;
import ridesharing.model.Location;
import ridesharing.model.Receipt;
import ridesharing.model.Tariff;
import ridesharing.model.Trip;
import ridesharing.model.TripStatus;
import ridesharing.strategy.MatchingStrategy;
import ridesharing.strategy.SurgePricing;

/**
 * Matches riders with free drivers and moves each trip from match to drop-off: the matcher picks
 * the driver, the surge pricing sets the multiplier at request time, and the tariff prices the ride.
 */
public final class RideService {
    private final MatchingStrategy matcher;
    private final SurgePricing surge;
    private final Tariff tariff;
    private final Clock clock;
    private final Map<String, Location> locationByDriver = new LinkedHashMap<>();
    private final Map<String, Trip> tripById = new HashMap<>();
    private final Set<String> busyDrivers = new HashSet<>(); // ids of drivers on an open trip
    private final Set<String> ridersOnTrip = new HashSet<>(); // ids of riders with an open trip
    private long nextTripNumber = 1;

    public RideService(MatchingStrategy matcher, SurgePricing surge, Tariff tariff, Clock clock) {
        this.matcher = Objects.requireNonNull(matcher, "matcher");
        this.surge = Objects.requireNonNull(surge, "surge");
        this.tariff = Objects.requireNonNull(tariff, "tariff");
        this.clock = Objects.requireNonNull(clock, "clock");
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

    /** Matches the rider with a free driver, quotes the surge of the moment and opens a MATCHED trip. */
    public Trip requestRide(String riderId, Location pickup, Location dropoff) {
        checkRide(riderId, pickup, dropoff);
        if (ridersOnTrip.contains(riderId)) {
            throw new RiderAlreadyOnTripException(riderId);
        }
        List<Driver> free = freeDrivers();
        int surgePercent = surge.surgePercent(free.size(), busyDrivers.size());
        Driver driver = chooseDriver(riderId, pickup, free);
        Trip trip = new Trip("T" + nextTripNumber++, riderId, driver.id(), pickup, dropoff,
                surgePercent, TripStatus.MATCHED, clock.instant());
        tripById.put(trip.id(), trip);
        busyDrivers.add(driver.id());
        ridersOnTrip.add(riderId);
        return trip;
    }

    /** The driver has picked the rider up, so the ride is under way from now. */
    public Trip startTrip(String tripId) {
        Trip started = trip(tripId).moveTo(TripStatus.IN_PROGRESS, clock.instant());
        tripById.put(started.id(), started);
        return started;
    }

    /** Ends the ride at its drop-off, frees the driver there, and prices the ride. */
    public Receipt completeTrip(String tripId) {
        Trip ride = trip(tripId);
        Trip completed = ride.moveTo(TripStatus.COMPLETED, clock.instant());
        close(completed);
        locationByDriver.put(completed.driverId(), completed.dropoff());
        long minutes = startedMinutes(Duration.between(ride.statusSince(), completed.statusSince()));
        long fare = tariff.fareCents(completed.blocks(), minutes, completed.surgePercent());
        return new Receipt(completed, minutes, fare);
    }

    /** The rider gives up before pickup: the trip ends, and the driver is free where they are. */
    public Trip cancelTrip(String tripId) {
        Trip cancelled = trip(tripId).moveTo(TripStatus.CANCELLED, clock.instant());
        close(cancelled);
        return cancelled;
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

    private Trip trip(String tripId) {
        Objects.requireNonNull(tripId, "tripId");
        Trip trip = tripById.get(tripId);
        if (trip == null) {
            throw new TripNotFoundException(tripId);
        }
        return trip;
    }

    /** Records an ended trip, and frees its driver and its rider. */
    private void close(Trip ended) {
        tripById.put(ended.id(), ended);
        busyDrivers.remove(ended.driverId());
        ridersOnTrip.remove(ended.riderId());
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

    /** Each started minute counts, so a ride of 12 minutes and 30 seconds is 13 minutes. */
    private static long startedMinutes(Duration ride) {
        long minutes = ride.toMinutes();
        return ride.compareTo(Duration.ofMinutes(minutes)) > 0 ? minutes + 1 : minutes;
    }
}

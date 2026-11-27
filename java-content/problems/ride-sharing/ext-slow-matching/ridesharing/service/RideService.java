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
 * Matches riders with free drivers and moves each trip from match to drop-off, for many riders at
 * once: one lock keeps who is free and who is riding consistent, and a slow matcher runs outside it.
 */
public final class RideService {
    private final Object lock = new Object();
    private final MatchingStrategy matcher;
    private final SurgePricing surge;
    private final Tariff tariff;
    private final Clock clock;
    // The records below change together, under lock.
    private final Map<String, Location> locationByDriver = new LinkedHashMap<>(); // guarded by lock
    private final Map<String, Trip> tripById = new HashMap<>(); // guarded by lock
    private final Set<String> busyDrivers = new HashSet<>(); // guarded by lock; drivers on an open trip
    private final Set<String> ridersOnTrip = new HashSet<>(); // guarded by lock; riders with an open trip
    private long nextTripNumber = 1; // guarded by lock

    public RideService(MatchingStrategy matcher, SurgePricing surge, Tariff tariff, Clock clock) {
        this.matcher = Objects.requireNonNull(matcher, "matcher");
        this.surge = Objects.requireNonNull(surge, "surge");
        this.tariff = Objects.requireNonNull(tariff, "tariff");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Registers a driver who is free at the given location. Safe from any thread. */
    public void addDriver(String driverId, Location location) {
        Objects.requireNonNull(driverId, "driverId");
        Objects.requireNonNull(location, "location");
        synchronized (lock) {
            if (locationByDriver.containsKey(driverId)) {
                throw new IllegalArgumentException("Driver " + driverId + " is already registered");
            }
            locationByDriver.put(driverId, location);
        }
    }

    /** Moves a registered driver to the location they just reported. Safe from any thread. */
    public void updateLocation(String driverId, Location location) {
        Objects.requireNonNull(driverId, "driverId");
        Objects.requireNonNull(location, "location");
        synchronized (lock) {
            if (!locationByDriver.containsKey(driverId)) {
                throw new DriverNotFoundException(driverId);
            }
            locationByDriver.put(driverId, location);
        }
    }

    /**
     * Matches the rider with a free driver. The matcher may be slow, so it runs outside the lock on a
     * snapshot of the free drivers; the claim re-checks that choice under the lock, and the rider
     * chooses again if another rider took the driver or the driver moved in the meantime.
     */
    public Trip requestRide(String riderId, Location pickup, Location dropoff) {
        checkRide(riderId, pickup, dropoff);
        while (true) {
            List<Driver> free;
            synchronized (lock) {
                checkRiderIsFree(riderId);
                free = freeDrivers();
            }
            Driver driver = chooseDriver(riderId, pickup, free);
            synchronized (lock) {
                checkRiderIsFree(riderId);
                if (stillFree(driver)) {
                    return claim(riderId, driver, pickup, dropoff);
                }
            }
        }
    }

    /** The driver has picked the rider up, so the ride is under way from now. */
    public Trip startTrip(String tripId) {
        synchronized (lock) {
            Trip started = trip(tripId).moveTo(TripStatus.IN_PROGRESS, clock.instant());
            tripById.put(started.id(), started);
            return started;
        }
    }

    /** Ends the ride at its drop-off, frees the driver there, and prices the ride after the lock. */
    public Receipt completeTrip(String tripId) {
        Trip ride;
        Trip completed;
        synchronized (lock) {
            ride = trip(tripId);
            completed = ride.moveTo(TripStatus.COMPLETED, clock.instant());
            close(completed);
            locationByDriver.put(completed.driverId(), completed.dropoff());
        }
        long minutes = startedMinutes(Duration.between(ride.statusSince(), completed.statusSince()));
        long fare = tariff.fareCents(completed.blocks(), minutes, completed.surgePercent());
        return new Receipt(completed, minutes, fare);
    }

    /** The rider gives up before pickup: the trip ends, and the driver is free where they are. */
    public Trip cancelTrip(String tripId) {
        synchronized (lock) {
            Trip cancelled = trip(tripId).moveTo(TripStatus.CANCELLED, clock.instant());
            close(cancelled);
            return cancelled;
        }
    }

    /** How many registered drivers have no open trip right now. */
    public int availableDriverCount() {
        synchronized (lock) {
            return locationByDriver.size() - busyDrivers.size();
        }
    }

    private static void checkRide(String riderId, Location pickup, Location dropoff) {
        Objects.requireNonNull(riderId, "riderId");
        Objects.requireNonNull(pickup, "pickup");
        Objects.requireNonNull(dropoff, "dropoff");
        if (pickup.equals(dropoff)) {
            throw new IllegalArgumentException("A ride needs a drop-off away from the pickup " + pickup);
        }
    }

    /** The trip with this id. Caller holds lock. */
    private Trip trip(String tripId) {
        Objects.requireNonNull(tripId, "tripId");
        Trip trip = tripById.get(tripId);
        if (trip == null) {
            throw new TripNotFoundException(tripId);
        }
        return trip;
    }

    /** Records an ended trip, and frees its driver and its rider. Caller holds lock. */
    private void close(Trip ended) {
        tripById.put(ended.id(), ended);
        busyDrivers.remove(ended.driverId());
        ridersOnTrip.remove(ended.riderId());
    }

    /** Throws if the rider already has an open trip. Caller holds lock. */
    private void checkRiderIsFree(String riderId) {
        if (ridersOnTrip.contains(riderId)) {
            throw new RiderAlreadyOnTripException(riderId);
        }
    }

    /** Whether the chosen driver is still free, and still where the matcher saw them. Caller holds lock. */
    private boolean stillFree(Driver driver) {
        return !busyDrivers.contains(driver.id()) && driver.location().equals(locationByDriver.get(driver.id()));
    }

    /** Opens a MATCHED trip, quoting the surge from the drivers free right now. Caller holds lock. */
    private Trip claim(String riderId, Driver driver, Location pickup, Location dropoff) {
        int surgePercent = surge.surgePercent(locationByDriver.size() - busyDrivers.size(), busyDrivers.size());
        Trip trip = new Trip("T" + nextTripNumber++, riderId, driver.id(), pickup, dropoff,
                surgePercent, TripStatus.MATCHED, clock.instant());
        tripById.put(trip.id(), trip);
        busyDrivers.add(driver.id());
        ridersOnTrip.add(riderId);
        return trip;
    }

    /** Asks the matcher to pick one of the free drivers in a snapshot, and checks that it did. Runs outside the lock. */
    private Driver chooseDriver(String riderId, Location pickup, List<Driver> free) {
        Driver driver = matcher.match(pickup, free)
                .orElseThrow(() -> new NoDriverAvailableException(riderId));
        if (!free.contains(driver)) {
            throw new IllegalStateException("The matcher chose " + driver.id() + ", who is not free");
        }
        return driver;
    }

    /** Every driver with no open trip, at their latest location, in the order they were added. Caller holds lock. */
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

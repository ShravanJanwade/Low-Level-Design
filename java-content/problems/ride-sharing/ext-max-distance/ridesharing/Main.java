package ridesharing;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.StringJoiner;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import ridesharing.exception.InvalidTripStateException;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.model.Location;
import ridesharing.model.Receipt;
import ridesharing.model.Tariff;
import ridesharing.model.Trip;
import ridesharing.service.RideService;
import ridesharing.strategy.DemandSurgePricing;
import ridesharing.strategy.MatchingStrategy;
import ridesharing.strategy.MaxDistanceMatcher;
import ridesharing.strategy.NearestDriverMatcher;

/** Runs every part with pickups capped at 10 blocks, so a rider far from every driver is turned away. */
public final class Main {
    private static final Tariff TARIFF = new Tariff(250, 100, 20);
    private static final int MAX_PICKUP_BLOCKS = 10;
    private static final int DRIVERS_AT_ONCE = 6;
    private static final int RIDERS_AT_ONCE = 8;
    private static final int PHONE_THREADS = 4;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        MatchingStrategy nearby = new MaxDistanceMatcher(new NearestDriverMatcher(), MAX_PICKUP_BLOCKS);
        RideService rides = new RideService(nearby, new DemandSurgePricing(), TARIFF, clock);
        System.out.println("Tariff: " + dollars(TARIFF.baseCents()) + " a ride, " + dollars(TARIFF.centsPerBlock())
                + " a block, " + dollars(TARIFF.centsPerMinute()) + " a started minute");
        StringJoiner drivers = new StringJoiner(", ", "Drivers: ", "");
        drivers.add(addDriver(rides, "D1", new Location(2, 0)));
        drivers.add(addDriver(rides, "D2", new Location(0, 2)));
        drivers.add(addDriver(rides, "D3", new Location(6, 5)));
        drivers.add(addDriver(rides, "D4", new Location(9, 1)));
        System.out.println(drivers);

        Trip first = request(rides, clock, "R1", new Location(0, 0), new Location(4, 5)).orElseThrow();
        Trip second = request(rides, clock, "R2", new Location(1, 3), new Location(8, 3)).orElseThrow();
        clock.advance(Duration.ofMinutes(1));
        Trip third = request(rides, clock, "R3", new Location(7, 7), new Location(2, 9)).orElseThrow();
        clock.advance(Duration.ofMinutes(1));
        request(rides, clock, "R4", new Location(8, 2), new Location(8, 9));
        request(rides, clock, "R5", new Location(3, 3), new Location(5, 5));

        clock.advance(Duration.ofMinutes(2));
        start(rides, clock, first);
        clock.advance(Duration.ofMinutes(1));
        Trip cancelled = rides.cancelTrip(second.id());
        System.out.println(time(clock) + " " + cancelled.riderId() + " cancels " + cancelled.id() + ", and "
                + cancelled.driverId() + " is free again");
        clock.advance(Duration.ofMinutes(1));
        start(rides, clock, third);
        tryToCancel(rides, clock, third);

        clock.advance(Duration.ofMinutes(10));
        complete(rides, clock, first);
        clock.advance(Duration.ofSeconds(270));
        complete(rides, clock, third);
        request(rides, clock, "R6", new Location(20, 20), new Location(25, 25));
        System.out.println("Free drivers: " + rides.availableDriverCount());

        ridersAtOnce(clock);
    }

    /** Eight riders at the same corner request at the same moment from four threads; six drivers are free. */
    private static void ridersAtOnce(ManualClock clock) throws InterruptedException, ExecutionException {
        RideService rides = new RideService(new NearestDriverMatcher(), new DemandSurgePricing(), TARIFF, clock);
        for (int i = 1; i <= DRIVERS_AT_ONCE; i++) {
            rides.addDriver("C" + i, new Location(i, 0));
        }
        List<Callable<Optional<Trip>>> requests = new ArrayList<>();
        for (int i = 1; i <= RIDERS_AT_ONCE; i++) {
            String riderId = "Q" + i;
            requests.add(() -> tryToRequest(rides, riderId, new Location(0, 0), new Location(5, 5)));
        }
        ExecutorService phones = Executors.newFixedThreadPool(PHONE_THREADS);
        List<Trip> trips = new ArrayList<>();
        try {
            for (Future<Optional<Trip>> result : phones.invokeAll(requests)) {
                result.get().ifPresent(trips::add);
            }
        } finally {
            phones.shutdown();
            phones.awaitTermination(5, TimeUnit.SECONDS);
        }
        long differentDrivers = trips.stream().map(Trip::driverId).distinct().count();
        System.out.println(RIDERS_AT_ONCE + " riders at once and " + DRIVERS_AT_ONCE + " free drivers: "
                + trips.size() + " matched with " + differentDrivers + " different drivers, "
                + (RIDERS_AT_ONCE - trips.size()) + " turned away");
        System.out.println("Surges quoted, lowest first: "
                + trips.stream().map(Trip::surgePercent).sorted().toList());
    }

    private static String addDriver(RideService rides, String driverId, Location location) {
        rides.addDriver(driverId, location);
        return driverId + " at " + location;
    }

    private static Optional<Trip> tryToRequest(RideService rides, String riderId, Location pickup, Location dropoff) {
        try {
            return Optional.of(rides.requestRide(riderId, pickup, dropoff));
        } catch (NoDriverAvailableException none) {
            return Optional.empty();
        }
    }

    private static Optional<Trip> request(
            RideService rides, ManualClock clock, String riderId, Location pickup, Location dropoff) {
        Optional<Trip> trip = tryToRequest(rides, riderId, pickup, dropoff);
        String outcome = trip.map(t -> "is matched with " + t.driverId() + " on " + t.id() + " at "
                        + t.surgePercent() + "% surge")
                .orElse("finds no free driver");
        System.out.println(time(clock) + " " + riderId + " at " + pickup + " " + outcome);
        return trip;
    }

    private static void start(RideService rides, ManualClock clock, Trip trip) {
        Trip started = rides.startTrip(trip.id());
        System.out.println(time(clock) + " " + started.driverId() + " picks up " + started.riderId() + ": "
                + started.id() + " is " + started.status());
    }

    private static void tryToCancel(RideService rides, ManualClock clock, Trip trip) {
        try {
            rides.cancelTrip(trip.id());
            System.out.println(time(clock) + " " + trip.riderId() + " cancels " + trip.id());
        } catch (InvalidTripStateException refused) {
            System.out.println(time(clock) + " " + trip.riderId() + " tries to cancel: " + refused.getMessage());
        }
    }

    private static void complete(RideService rides, ManualClock clock, Trip trip) {
        Receipt receipt = rides.completeTrip(trip.id());
        Trip done = receipt.trip();
        System.out.println(time(clock) + " " + done.id() + " drops " + done.riderId() + " at " + done.dropoff()
                + ": " + done.blocks() + " blocks, " + receipt.rideMinutes() + " minutes, "
                + done.surgePercent() + "% surge, fare " + dollars(receipt.fareCents()));
    }

    private static LocalTime time(ManualClock clock) {
        return LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}

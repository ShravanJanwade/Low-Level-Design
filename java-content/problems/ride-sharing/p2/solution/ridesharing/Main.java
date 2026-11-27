package ridesharing;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.StringJoiner;
import ridesharing.exception.InvalidTripStateException;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.model.Location;
import ridesharing.model.Receipt;
import ridesharing.model.Tariff;
import ridesharing.model.Trip;
import ridesharing.service.RideService;
import ridesharing.strategy.DemandSurgePricing;
import ridesharing.strategy.NearestDriverMatcher;

/** Runs part 2: the surge rising as drivers get busy, a cancellation, and two rides priced at drop-off. */
public final class Main {
    private static final Tariff TARIFF = new Tariff(250, 100, 20);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        RideService rides = new RideService(new NearestDriverMatcher(), new DemandSurgePricing(), TARIFF, clock);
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
        System.out.println("Free drivers: " + rides.availableDriverCount());
    }

    private static String addDriver(RideService rides, String driverId, Location location) {
        rides.addDriver(driverId, location);
        return driverId + " at " + location;
    }

    private static Optional<Trip> request(
            RideService rides, ManualClock clock, String riderId, Location pickup, Location dropoff) {
        try {
            Trip trip = rides.requestRide(riderId, pickup, dropoff);
            System.out.println(time(clock) + " " + riderId + " at " + pickup + " is matched with "
                    + trip.driverId() + " on " + trip.id() + " at " + trip.surgePercent() + "% surge");
            return Optional.of(trip);
        } catch (NoDriverAvailableException none) {
            System.out.println(time(clock) + " " + riderId + " at " + pickup + ": " + none.getMessage());
            return Optional.empty();
        }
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
                + ": " + done.pickup().distanceTo(done.dropoff()) + " blocks, " + receipt.rideMinutes()
                + " minutes, " + done.surgePercent() + "% surge, fare " + dollars(receipt.fareCents()));
    }

    private static LocalTime time(ManualClock clock) {
        return LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}

package ridesharing.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ridesharing.ManualClock;
import ridesharing.exception.DriverNotFoundException;
import ridesharing.exception.InvalidTripStateException;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.exception.RiderAlreadyOnTripException;
import ridesharing.exception.TripNotFoundException;
import ridesharing.model.Driver;
import ridesharing.model.Location;
import ridesharing.model.Receipt;
import ridesharing.model.Tariff;
import ridesharing.model.Trip;
import ridesharing.strategy.DemandSurgePricing;
import ridesharing.strategy.MatchingStrategy;
import ridesharing.strategy.NearestDriverMatcher;
import ridesharing.strategy.SurgePricing;

@DisplayName("RideService, part 2, hidden cases")
class RideServiceHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Tariff TARIFF = new Tariff(250, 100, 20);
    private static final SurgePricing NO_SURGE = (freeDrivers, busyDrivers) -> 100;

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final RideService rides = service(new NearestDriverMatcher(), NO_SURGE);

    @Test
    @DisplayName("distance is counted in blocks along the grid, not in a straight line")
    void gridDistance() {
        rides.addDriver("D1", at(3, 0));
        rides.addDriver("D2", at(2, 2));

        Trip trip = rides.requestRide("R1", at(0, 0), at(5, 5));

        assertEquals("D1", trip.driverId(), "D1 is 3 blocks away and D2 is 4, though D2 is nearer as the crow flies");
    }

    @Test
    @DisplayName("a rider with an open trip cannot request a second ride, and nothing changes")
    void oneOpenTripPerRider() {
        rides.addDriver("D1", at(0, 0));
        rides.addDriver("D2", at(5, 5));
        rides.requestRide("R1", at(1, 1), at(2, 2));

        assertThrows(RiderAlreadyOnTripException.class, () -> rides.requestRide("R1", at(1, 1), at(3, 3)));
        assertEquals(1, rides.availableDriverCount());
    }

    @Test
    @DisplayName("a request with no drivers registered throws NoDriverAvailableException")
    void noDriversAtAll() {
        assertThrows(NoDriverAvailableException.class, () -> rides.requestRide("R1", at(0, 0), at(1, 1)));
    }

    @Test
    @DisplayName("a refused request uses up no trip id")
    void refusedRequestUsesNoTripId() {
        rides.addDriver("D1", at(0, 0));
        rides.requestRide("R1", at(1, 1), at(2, 2));
        assertThrows(NoDriverAvailableException.class, () -> rides.requestRide("R2", at(1, 1), at(2, 3)));

        rides.addDriver("D2", at(4, 4));
        Trip second = rides.requestRide("R2", at(1, 1), at(2, 3));

        assertEquals("T2", second.id());
    }

    @Test
    @DisplayName("a ride whose pickup and drop-off are the same place is refused")
    void samePlace() {
        rides.addDriver("D1", at(0, 0));

        assertThrows(IllegalArgumentException.class, () -> rides.requestRide("R1", at(2, 2), at(2, 2)));
        assertEquals(1, rides.availableDriverCount());
    }

    @Test
    @DisplayName("adding a driver id twice throws IllegalArgumentException")
    void duplicateDriver() {
        rides.addDriver("D1", at(0, 0));

        assertThrows(IllegalArgumentException.class, () -> rides.addDriver("D1", at(4, 4)));
    }

    @Test
    @DisplayName("moving a driver who was never added throws DriverNotFoundException")
    void unknownDriverMoves() {
        assertThrows(DriverNotFoundException.class, () -> rides.updateLocation("D9", at(1, 1)));
    }

    @Test
    @DisplayName("the service rejects a matcher's choice that is not a free driver")
    void rejectsAChoiceThatIsNotFree() {
        MatchingStrategy ghost = (pickup, freeDrivers) -> Optional.of(new Driver("GHOST", pickup));
        RideService strict = service(ghost, NO_SURGE);
        strict.addDriver("D1", at(0, 0));

        assertThrows(IllegalStateException.class, () -> strict.requestRide("R1", at(1, 1), at(2, 2)));
        assertEquals(1, strict.availableDriverCount());
    }

    @Test
    @DisplayName("the matcher is offered only the free drivers, in the order they were added")
    void offersOnlyFreeDrivers() {
        List<List<String>> offered = new ArrayList<>();
        MatchingStrategy recording = (pickup, freeDrivers) -> {
            offered.add(freeDrivers.stream().map(Driver::id).toList());
            return new NearestDriverMatcher().match(pickup, freeDrivers);
        };
        RideService watched = service(recording, NO_SURGE);
        watched.addDriver("D3", at(0, 0));
        watched.addDriver("D1", at(5, 5));
        watched.addDriver("D2", at(9, 9));
        watched.requestRide("R1", at(0, 1), at(2, 2));

        watched.requestRide("R2", at(0, 1), at(3, 3));

        assertEquals(List.of(List.of("D3", "D1", "D2"), List.of("D1", "D2")), offered);
    }

    @Test
    @DisplayName("the nearest matcher returns nothing when no driver is free")
    void nearestMatcherWithNoDrivers() {
        assertEquals(Optional.empty(), new NearestDriverMatcher().match(at(0, 0), List.of()));
    }

    @Test
    @DisplayName("part of a minute counts as a whole minute")
    void startedMinutes() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(0, 0), at(4, 2));
        rides.startTrip(trip.id());
        clock.advance(Duration.ofSeconds(12 * 60 + 30));

        Receipt receipt = rides.completeTrip(trip.id());

        assertEquals(13, receipt.rideMinutes());
        assertEquals(250 + 6 * 100 + 13 * 20, receipt.fareCents());
    }

    @Test
    @DisplayName("only the ride itself is timed: waiting for pickup costs nothing")
    void waitingForPickupIsFree() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(0, 0), at(4, 2));
        clock.advance(Duration.ofMinutes(7));
        rides.startTrip(trip.id());
        clock.advance(Duration.ofMinutes(12));

        Receipt receipt = rides.completeTrip(trip.id());

        assertEquals(12, receipt.rideMinutes());
    }

    @Test
    @DisplayName("a surged fare is rounded down to the cent")
    void surgedFareRoundsDown() {
        RideService surged = service(new NearestDriverMatcher(), (freeDrivers, busyDrivers) -> 125);
        surged.addDriver("D1", at(0, 0));
        Trip trip = surged.requestRide("R1", at(0, 0), at(4, 2));
        surged.startTrip(trip.id());
        clock.advance(Duration.ofMinutes(12));

        assertEquals(1362, surged.completeTrip(trip.id()).fareCents(), "1090 cents at 125 percent is 1362.5");
    }

    @Test
    @DisplayName("a trip already under way cannot be cancelled")
    void cancelAfterPickup() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(1, 1), at(4, 4));
        rides.startTrip(trip.id());

        assertThrows(InvalidTripStateException.class, () -> rides.cancelTrip(trip.id()));
        assertEquals(0, rides.availableDriverCount());
    }

    @Test
    @DisplayName("a completed trip cannot be completed again")
    void completeTwice() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(1, 1), at(4, 4));
        rides.startTrip(trip.id());
        rides.completeTrip(trip.id());

        assertThrows(InvalidTripStateException.class, () -> rides.completeTrip(trip.id()));
    }

    @Test
    @DisplayName("a cancelled trip cannot be started")
    void startAfterCancel() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(1, 1), at(4, 4));
        rides.cancelTrip(trip.id());

        assertThrows(InvalidTripStateException.class, () -> rides.startTrip(trip.id()));
    }

    @Test
    @DisplayName("a cancelled trip leaves its driver where they were")
    void cancelLeavesTheDriverInPlace() {
        rides.addDriver("D1", at(0, 0));
        rides.addDriver("D2", at(8, 9));
        Trip trip = rides.requestRide("R1", at(0, 1), at(9, 9));
        rides.cancelTrip(trip.id());

        Trip next = rides.requestRide("R2", at(1, 1), at(3, 3));

        assertEquals("D1", next.driverId(), "D1 never drove to the drop-off, so it is still 2 blocks away");
    }

    @Test
    @DisplayName("a rider can request again once their trip is completed or cancelled")
    void requestAgainAfterTheTripEnds() {
        rides.addDriver("D1", at(0, 0));
        Trip first = rides.requestRide("R1", at(1, 1), at(4, 4));
        rides.startTrip(first.id());
        rides.completeTrip(first.id());
        Trip second = rides.requestRide("R1", at(4, 4), at(0, 0));
        rides.cancelTrip(second.id());

        Trip third = rides.requestRide("R1", at(4, 4), at(1, 1));

        assertEquals("T3", third.id());
    }

    @Test
    @DisplayName("the surge is fixed at request time, even if more drivers get busy before the ride ends")
    void surgeIsFixedAtRequestTime() {
        RideService demand = service(new NearestDriverMatcher(), new DemandSurgePricing());
        for (int i = 1; i <= 4; i++) {
            demand.addDriver("D" + i, at(i, 0));
        }
        Trip first = demand.requestRide("R1", at(0, 0), at(4, 2));
        demand.requestRide("R2", at(0, 0), at(5, 5));
        demand.requestRide("R3", at(0, 0), at(5, 5));
        demand.startTrip(first.id());
        clock.advance(Duration.ofMinutes(12));

        Receipt receipt = demand.completeTrip(first.id());

        assertEquals(1090, receipt.fareCents(), "R1 was quoted 100 percent when it asked");
    }

    @Test
    @DisplayName("starting, completing or cancelling an unknown trip throws TripNotFoundException")
    void unknownTrip() {
        assertThrows(TripNotFoundException.class, () -> rides.startTrip("T9"));
        assertThrows(TripNotFoundException.class, () -> rides.completeTrip("T9"));
        assertThrows(TripNotFoundException.class, () -> rides.cancelTrip("T9"));
    }

    private RideService service(MatchingStrategy matcher, SurgePricing surge) {
        return new RideService(matcher, surge, TARIFF, clock);
    }

    private static Location at(int x, int y) {
        return new Location(x, y);
    }
}

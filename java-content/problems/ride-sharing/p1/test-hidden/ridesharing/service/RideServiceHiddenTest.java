package ridesharing.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ridesharing.exception.DriverNotFoundException;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.exception.RiderAlreadyOnTripException;
import ridesharing.model.Driver;
import ridesharing.model.Location;
import ridesharing.model.Trip;
import ridesharing.strategy.MatchingStrategy;
import ridesharing.strategy.NearestDriverMatcher;

@DisplayName("RideService, part 1, hidden cases")
class RideServiceHiddenTest {
    private final RideService rides = new RideService(new NearestDriverMatcher());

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
        RideService strict = new RideService(ghost);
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
        RideService watched = new RideService(recording);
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

    private static Location at(int x, int y) {
        return new Location(x, y);
    }
}

package ridesharing.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.model.Location;
import ridesharing.model.Trip;
import ridesharing.strategy.NearestDriverMatcher;

@DisplayName("RideService, part 1")
class RideServiceTest {
    private final RideService rides = new RideService(new NearestDriverMatcher());

    @Test
    @DisplayName("a ride goes to the nearest free driver")
    void nearestDriver() {
        rides.addDriver("D1", at(0, 0));
        rides.addDriver("D2", at(5, 5));
        rides.addDriver("D3", at(9, 0));

        Trip trip = rides.requestRide("R1", at(6, 4), at(0, 9));

        assertEquals("D2", trip.driverId());
    }

    @Test
    @DisplayName("two drivers at the same distance: the one whose id comes first gets the ride")
    void tieGoesToTheFirstId() {
        rides.addDriver("D2", at(2, 0));
        rides.addDriver("D1", at(0, 2));

        Trip trip = rides.requestRide("R1", at(0, 0), at(5, 5));

        assertEquals("D1", trip.driverId());
    }

    @Test
    @DisplayName("a trip records the rider, the driver, the pickup and the drop-off")
    void tripRecordsTheRide() {
        rides.addDriver("D1", at(1, 1));

        Trip trip = rides.requestRide("R1", at(0, 0), at(4, 2));

        assertEquals("T1", trip.id());
        assertEquals("R1", trip.riderId());
        assertEquals("D1", trip.driverId());
        assertEquals(at(0, 0), trip.pickup());
        assertEquals(at(4, 2), trip.dropoff());
    }

    @Test
    @DisplayName("a matched driver is not offered to the next rider, and trip ids count up")
    void busyDriverIsSkipped() {
        rides.addDriver("D1", at(0, 0));
        rides.addDriver("D2", at(7, 7));
        rides.requestRide("R1", at(1, 0), at(3, 3));

        Trip second = rides.requestRide("R2", at(1, 0), at(4, 4));

        assertEquals("D2", second.driverId());
        assertEquals("T2", second.id());
    }

    @Test
    @DisplayName("matching uses the location a driver reported last")
    void usesTheLatestLocation() {
        rides.addDriver("D1", at(9, 9));
        rides.addDriver("D2", at(3, 3));
        rides.updateLocation("D1", at(1, 0));

        Trip trip = rides.requestRide("R1", at(0, 0), at(5, 5));

        assertEquals("D1", trip.driverId());
    }

    @Test
    @DisplayName("requesting a ride when every driver is busy throws NoDriverAvailableException")
    void everyDriverBusy() {
        rides.addDriver("D1", at(0, 0));
        rides.requestRide("R1", at(1, 1), at(2, 2));

        assertThrows(NoDriverAvailableException.class, () -> rides.requestRide("R2", at(1, 1), at(3, 3)));
    }

    @Test
    @DisplayName("availableDriverCount counts only the drivers with no trip")
    void availableDriverCount() {
        rides.addDriver("D1", at(0, 0));
        rides.addDriver("D2", at(5, 5));
        rides.addDriver("D3", at(9, 9));

        rides.requestRide("R1", at(0, 1), at(2, 2));

        assertEquals(2, rides.availableDriverCount());
    }

    private static Location at(int x, int y) {
        return new Location(x, y);
    }
}

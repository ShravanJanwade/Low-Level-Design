package ridesharing.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ridesharing.ManualClock;
import ridesharing.exception.InvalidTripStateException;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.model.Location;
import ridesharing.model.Receipt;
import ridesharing.model.Tariff;
import ridesharing.model.Trip;
import ridesharing.model.TripStatus;
import ridesharing.strategy.DemandSurgePricing;
import ridesharing.strategy.NearestDriverMatcher;
import ridesharing.strategy.SurgePricing;

@DisplayName("RideService, part 2")
class RideServiceTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Tariff TARIFF = new Tariff(250, 100, 20);
    private static final SurgePricing NO_SURGE = (freeDrivers, busyDrivers) -> 100;

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final RideService rides = service(NO_SURGE);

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

    @Test
    @DisplayName("a new trip is MATCHED and keeps the surge quoted when it was requested")
    void newTripIsMatched() {
        RideService surged = service((freeDrivers, busyDrivers) -> 150);
        surged.addDriver("D1", at(0, 0));

        Trip trip = surged.requestRide("R1", at(1, 1), at(4, 4));

        assertEquals(TripStatus.MATCHED, trip.status());
        assertEquals(150, trip.surgePercent());
    }

    @Test
    @DisplayName("picking the rider up moves the trip to IN_PROGRESS")
    void startTrip() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(1, 1), at(4, 4));

        Trip started = rides.startTrip(trip.id());

        assertEquals(TripStatus.IN_PROGRESS, started.status());
    }

    @Test
    @DisplayName("a completed ride costs the base fare plus each block and each started minute")
    void fare() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(0, 0), at(4, 2));
        rides.startTrip(trip.id());
        clock.advance(Duration.ofMinutes(12));

        Receipt receipt = rides.completeTrip(trip.id());

        assertEquals(TripStatus.COMPLETED, receipt.trip().status());
        assertEquals(12, receipt.rideMinutes());
        assertEquals(250 + 6 * 100 + 12 * 20, receipt.fareCents());
    }

    @Test
    @DisplayName("the surge quoted at request time multiplies the fare")
    void surgeMultipliesTheFare() {
        RideService surged = service((freeDrivers, busyDrivers) -> 150);
        surged.addDriver("D1", at(0, 0));
        Trip trip = surged.requestRide("R1", at(0, 0), at(4, 2));
        surged.startTrip(trip.id());
        clock.advance(Duration.ofMinutes(12));

        Receipt receipt = surged.completeTrip(trip.id());

        assertEquals(1635, receipt.fareCents(), "1090 cents at 150 percent");
    }

    @Test
    @DisplayName("a completed trip frees its driver at the drop-off point")
    void completedTripFreesTheDriverAtTheDropoff() {
        rides.addDriver("D1", at(0, 0));
        rides.addDriver("D2", at(5, 0));
        Trip trip = rides.requestRide("R1", at(0, 1), at(9, 9));
        rides.startTrip(trip.id());

        rides.completeTrip(trip.id());
        Trip next = rides.requestRide("R2", at(8, 9), at(0, 0));

        assertEquals("D1", next.driverId());
    }

    @Test
    @DisplayName("a rider can cancel before pickup, and the driver is free for the next rider")
    void cancelBeforePickup() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(1, 1), at(4, 4));

        Trip cancelled = rides.cancelTrip(trip.id());
        Trip next = rides.requestRide("R2", at(1, 1), at(5, 5));

        assertEquals(TripStatus.CANCELLED, cancelled.status());
        assertEquals("D1", next.driverId());
    }

    @Test
    @DisplayName("a trip that has not been started cannot be completed")
    void completeBeforeStart() {
        rides.addDriver("D1", at(0, 0));
        Trip trip = rides.requestRide("R1", at(1, 1), at(4, 4));

        assertThrows(InvalidTripStateException.class, () -> rides.completeTrip(trip.id()));
    }

    @Test
    @DisplayName("demand surge rises as drivers get busy: four riders in a row are quoted 100, 100, 150 and 200")
    void demandSurgeRises() {
        RideService demand = service(new DemandSurgePricing());
        for (int i = 1; i <= 4; i++) {
            demand.addDriver("D" + i, at(i, 0));
        }

        List<Integer> surges = Stream.of("R1", "R2", "R3", "R4")
                .map(rider -> demand.requestRide(rider, at(0, 0), at(5, 5)).surgePercent())
                .toList();

        assertEquals(List.of(100, 100, 150, 200), surges);
    }

    private RideService service(SurgePricing surge) {
        return new RideService(new NearestDriverMatcher(), surge, TARIFF, clock);
    }

    private static Location at(int x, int y) {
        return new Location(x, y);
    }
}

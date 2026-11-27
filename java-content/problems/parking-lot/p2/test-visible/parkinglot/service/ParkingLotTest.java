package parkinglot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.ManualClock;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.model.ParkingFloor;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.strategy.BestFitAllocator;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.HourlyFeeStrategy;

@DisplayName("ParkingLot, part 2")
class ParkingLotTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Map<VehicleType, Long> RATES =
            Map.of(VehicleType.MOTORCYCLE, 100L, VehicleType.CAR, 200L, VehicleType.TRUCK, 400L);

    private final ManualClock clock = new ManualClock(NINE_AM);

    /** Floor 1: 1-1 SMALL, 1-2 COMPACT, 1-3 COMPACT, 1-4 LARGE. Floor 2: 2-1 COMPACT, 2-2 LARGE. */
    private ParkingLot lot() {
        return lot(new HourlyFeeStrategy(RATES));
    }

    private ParkingLot lot(FeeStrategy fees) {
        List<ParkingFloor> floors = List.of(
                ParkingFloor.of(1, SpotSize.SMALL, SpotSize.COMPACT, SpotSize.COMPACT, SpotSize.LARGE),
                ParkingFloor.of(2, SpotSize.COMPACT, SpotSize.LARGE));
        return new ParkingLot(floors, new BestFitAllocator(), fees, clock);
    }

    @Test
    @DisplayName("the first car gets ticket T1, stamped with the time it entered")
    void firstTicket() {
        Ticket ticket = lot().park(car("CAR-1"));

        assertEquals("T1", ticket.id());
        assertEquals(NINE_AM, ticket.entryTime());
    }

    @Test
    @DisplayName("a car gets a compact spot on the lowest floor")
    void carGetsCompact() {
        assertEquals("1-2", lot().park(car("CAR-1")).spotId());
    }

    @Test
    @DisplayName("a motorcycle gets the small spot")
    void motorcycleGetsSmall() {
        assertEquals("1-1", lot().park(vehicle("MOTO-1", VehicleType.MOTORCYCLE)).spotId());
    }

    @Test
    @DisplayName("a truck gets a large spot")
    void truckGetsLarge() {
        assertEquals("1-4", lot().park(truck("TRUCK-1")).spotId());
    }

    @Test
    @DisplayName("a car takes a compact spot on floor 2 before a large spot on floor 1")
    void bestFitBeforeLowerFloor() {
        ParkingLot lot = lot();
        lot.park(car("CAR-1"));
        lot.park(car("CAR-2"));

        assertEquals("2-1", lot.park(car("CAR-3")).spotId());
    }

    @Test
    @DisplayName("a car takes a large spot once every compact spot is taken")
    void carTakesLargeWhenCompactIsFull() {
        ParkingLot lot = lot();
        lot.park(car("CAR-1"));
        lot.park(car("CAR-2"));
        lot.park(car("CAR-3"));

        assertEquals("1-4", lot.park(car("CAR-4")).spotId());
    }

    @Test
    @DisplayName("a truck is turned away when every large spot is taken, even with smaller spots free")
    void truckNeedsLarge() {
        ParkingLot lot = lot();
        lot.park(truck("TRUCK-1"));
        lot.park(truck("TRUCK-2"));

        assertThrows(NoSpotAvailableException.class, () -> lot.park(truck("TRUCK-3")));
        assertEquals(4, lot.freeSpotCount());
    }

    @Test
    @DisplayName("parking in a full lot throws NoSpotAvailableException")
    void fullLot() {
        ParkingLot lot = lot();
        for (int i = 1; i <= 6; i++) {
            lot.park(vehicle("MOTO-" + i, VehicleType.MOTORCYCLE));
        }
        Vehicle oneTooMany = vehicle("MOTO-7", VehicleType.MOTORCYCLE);

        assertThrows(NoSpotAvailableException.class, () -> lot.park(oneTooMany));
    }

    @Test
    @DisplayName("a spot freed by a leaving vehicle goes to the next vehicle that fits")
    void freedSpotIsReused() {
        ParkingLot lot = lot();
        Ticket first = lot.park(car("CAR-1"));
        lot.park(car("CAR-2"));

        lot.unpark(first.id());

        assertEquals("1-2", lot.park(car("CAR-3")).spotId());
    }

    @Test
    @DisplayName("a truck pays the truck rate for each started hour")
    void truckRate() {
        ParkingLot lot = lot();
        Ticket ticket = lot.park(truck("TRUCK-1"));
        clock.advance(Duration.ofMinutes(90));

        assertEquals(800, lot.unpark(ticket.id()).feeCents());
    }

    @Test
    @DisplayName("a stay of two and a half hours is charged three hours")
    void chargesEachStartedHour() {
        ParkingLot lot = lot();
        Ticket ticket = lot.park(car("CAR-1"));
        clock.advance(Duration.ofMinutes(150));

        assertEquals(600, lot.unpark(ticket.id()).feeCents());
    }

    @Test
    @DisplayName("the lot charges whatever its fee strategy says")
    void usesItsFeeStrategy() {
        ParkingLot lot = lot((ticket, exit) -> 1_234);
        Ticket ticket = lot.park(car("CAR-1"));

        assertEquals(1_234, lot.unpark(ticket.id()).feeCents());
    }

    @Test
    @DisplayName("freeSpotCount goes down as vehicles park and up as they leave")
    void freeSpotCount() {
        ParkingLot lot = lot();
        Ticket first = lot.park(car("CAR-1"));
        lot.park(truck("TRUCK-1"));
        assertEquals(4, lot.freeSpotCount());

        lot.unpark(first.id());

        assertEquals(5, lot.freeSpotCount());
    }

    @Test
    @DisplayName("freeSpotCount(size) counts the free spots of one size on every floor")
    void freeSpotCountBySize() {
        ParkingLot lot = lot();
        lot.park(car("CAR-1"));

        assertEquals(1, lot.freeSpotCount(SpotSize.SMALL));
        assertEquals(2, lot.freeSpotCount(SpotSize.COMPACT));
        assertEquals(2, lot.freeSpotCount(SpotSize.LARGE));
    }

    private static Vehicle car(String plate) {
        return vehicle(plate, VehicleType.CAR);
    }

    private static Vehicle truck(String plate) {
        return vehicle(plate, VehicleType.TRUCK);
    }

    private static Vehicle vehicle(String plate, VehicleType type) {
        return new Vehicle(plate, type);
    }
}

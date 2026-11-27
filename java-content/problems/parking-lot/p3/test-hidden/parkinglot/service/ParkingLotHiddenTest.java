package parkinglot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.ManualClock;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.exception.TicketNotFoundException;
import parkinglot.exception.VehicleAlreadyParkedException;
import parkinglot.model.ParkingFloor;
import parkinglot.model.ParkingSpot;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.strategy.BestFitAllocator;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.HourlyFeeStrategy;
import parkinglot.strategy.SpotAllocator;

@DisplayName("ParkingLot, part 3, hidden cases")
class ParkingLotHiddenTest {
    private static final Map<VehicleType, Long> RATES =
            Map.of(VehicleType.MOTORCYCLE, 100L, VehicleType.CAR, 200L, VehicleType.TRUCK, 400L);
    private final FeeStrategy fees = new HourlyFeeStrategy(RATES);
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    /** Floor 1: 1-1 SMALL, 1-2 COMPACT, 1-3 COMPACT, 1-4 LARGE. Floor 2: 2-1 COMPACT, 2-2 LARGE. */
    private static List<ParkingFloor> floors() {
        return List.of(
                ParkingFloor.of(1, SpotSize.SMALL, SpotSize.COMPACT, SpotSize.COMPACT, SpotSize.LARGE),
                ParkingFloor.of(2, SpotSize.COMPACT, SpotSize.LARGE));
    }

    private ParkingLot lot(SpotAllocator allocator) {
        return new ParkingLot(floors(), allocator, fees, clock);
    }

    private ParkingLot lot() {
        return lot(new BestFitAllocator());
    }

    @Test
    @DisplayName("a motorcycle takes a compact spot when no small spot is free")
    void motorcycleMovesUp() {
        ParkingLot lot = lot();
        lot.park(motorcycle("MOTO-1"));

        assertEquals("1-2", lot.park(motorcycle("MOTO-2")).spotId());
    }

    @Test
    @DisplayName("the lot hands its allocator only the free spots, floor by floor")
    void allocatorSeesOnlyFreeSpots() {
        List<List<String>> seen = new ArrayList<>();
        SpotAllocator recording = (vehicle, free) -> {
            seen.add(free.stream().map(ParkingSpot::id).toList());
            return new BestFitAllocator().findSpot(vehicle, free);
        };
        ParkingLot lot = lot(recording);
        lot.park(car("CAR-1"));

        lot.park(car("CAR-2"));

        assertEquals(List.of("1-1", "1-3", "1-4", "2-1", "2-2"), seen.get(1));
    }

    @Test
    @DisplayName("the lot rejects an allocator's choice that is not a free spot")
    void rejectsATakenSpot() {
        ParkingSpot taken = new ParkingSpot(1, 2, SpotSize.COMPACT);
        ParkingLot lot = lot((vehicle, free) -> Optional.of(taken));
        lot.park(car("CAR-1"));

        assertThrows(IllegalStateException.class, () -> lot.park(car("CAR-2")));
        assertEquals(5, lot.freeSpotCount());
    }

    @Test
    @DisplayName("an allocator that finds nothing means NoSpotAvailableException")
    void emptyChoiceMeansFull() {
        ParkingLot lot = lot((vehicle, free) -> Optional.empty());

        assertThrows(NoSpotAvailableException.class, () -> lot.park(car("CAR-1")));
        assertEquals(6, lot.freeSpotCount());
    }

    @Test
    @DisplayName("the same vehicle cannot park twice while it is inside")
    void sameVehicleTwice() {
        ParkingLot lot = lot();
        lot.park(car("CAR-1"));

        assertThrows(VehicleAlreadyParkedException.class, () -> lot.park(car("CAR-1")));
        assertEquals(5, lot.freeSpotCount());
    }

    @Test
    @DisplayName("a vehicle that has left can park again")
    void parkAgainAfterLeaving() {
        ParkingLot lot = lot();
        Ticket first = lot.park(car("CAR-1"));
        lot.unpark(first.id());

        assertEquals("1-2", lot.park(car("CAR-1")).spotId());
    }

    @Test
    @DisplayName("ticket ids are never reused, even after a vehicle leaves")
    void ticketIdsAreUnique() {
        ParkingLot lot = lot();
        lot.unpark(lot.park(car("CAR-1")).id());

        assertEquals("T2", lot.park(car("CAR-2")).id());
    }

    @Test
    @DisplayName("an unknown ticket id throws TicketNotFoundException")
    void unknownTicket() {
        ParkingLot lot = lot();
        lot.park(car("CAR-1"));

        assertThrows(TicketNotFoundException.class, () -> lot.unpark("T99"));
        assertEquals(5, lot.freeSpotCount());
    }

    @Test
    @DisplayName("a ticket cannot be used to leave twice")
    void ticketUsedTwice() {
        ParkingLot lot = lot();
        Ticket ticket = lot.park(car("CAR-1"));
        lot.unpark(ticket.id());

        assertThrows(TicketNotFoundException.class, () -> lot.unpark(ticket.id()));
    }

    @Test
    @DisplayName("a vehicle turned away changes nothing")
    void refusedVehicleChangesNothing() {
        ParkingLot lot = lot();
        lot.park(truck("TRUCK-1"));
        lot.park(truck("TRUCK-2"));

        assertThrows(NoSpotAvailableException.class, () -> lot.park(truck("TRUCK-3")));
        assertEquals(1, lot.freeSpotCount(SpotSize.SMALL));
        assertEquals(3, lot.freeSpotCount(SpotSize.COMPACT));
        assertEquals(0, lot.freeSpotCount(SpotSize.LARGE));
    }

    @Test
    @DisplayName("a lot needs at least one floor")
    void needsAFloor() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new ParkingLot(List.of(), new BestFitAllocator(), fees, clock));
    }

    @Test
    @DisplayName("two floors with the same number are rejected")
    void duplicateFloors() {
        List<ParkingFloor> twice =
                List.of(ParkingFloor.of(1, SpotSize.COMPACT), ParkingFloor.of(1, SpotSize.LARGE));

        assertThrows(
                IllegalArgumentException.class,
                () -> new ParkingLot(twice, new BestFitAllocator(), fees, clock));
    }

    @Test
    @DisplayName("a lot needs an allocator, a fee strategy and a clock")
    void needsItsCollaborators() {
        BestFitAllocator allocator = new BestFitAllocator();
        assertThrows(NullPointerException.class, () -> new ParkingLot(floors(), null, fees, clock));
        assertThrows(NullPointerException.class, () -> new ParkingLot(floors(), allocator, null, clock));
        assertThrows(NullPointerException.class, () -> new ParkingLot(floors(), allocator, fees, null));
    }

    @Test
    @DisplayName("parking a null vehicle fails fast with NullPointerException")
    void nullVehicle() {
        ParkingLot lot = lot();

        assertThrows(NullPointerException.class, () -> lot.park(null));
    }

    private static Vehicle car(String plate) {
        return new Vehicle(plate, VehicleType.CAR);
    }

    private static Vehicle truck(String plate) {
        return new Vehicle(plate, VehicleType.TRUCK);
    }

    private static Vehicle motorcycle(String plate) {
        return new Vehicle(plate, VehicleType.MOTORCYCLE);
    }
}

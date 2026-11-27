package parkinglot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.ManualClock;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.model.Receipt;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;

@DisplayName("ParkingLot, part 1")
class ParkingLotTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final long CENTS_PER_HOUR = 200;

    private final ManualClock clock = new ManualClock(NINE_AM);

    @Test
    @DisplayName("the first car gets spot 1-1 and ticket T1")
    void firstCar() {
        ParkingLot lot = new ParkingLot(3, CENTS_PER_HOUR, clock);

        Ticket ticket = lot.park(car("KA-01"));

        assertEquals("1-1", ticket.spotId());
        assertEquals("T1", ticket.id());
    }

    @Test
    @DisplayName("each new car gets the lowest-numbered free spot")
    void lowestFreeSpot() {
        ParkingLot lot = new ParkingLot(3, CENTS_PER_HOUR, clock);
        lot.park(car("KA-01"));

        Ticket second = lot.park(car("KA-02"));

        assertEquals("1-2", second.spotId());
        assertEquals("T2", second.id());
    }

    @Test
    @DisplayName("a ticket records the vehicle and the time it entered")
    void ticketRecordsEntry() {
        ParkingLot lot = new ParkingLot(3, CENTS_PER_HOUR, clock);
        Vehicle bike = new Vehicle("KA-07", VehicleType.MOTORCYCLE);

        Ticket ticket = lot.park(bike);

        assertEquals(bike, ticket.vehicle());
        assertEquals(NINE_AM, ticket.entryTime());
    }

    @Test
    @DisplayName("a spot freed by a leaving car goes to the next car")
    void freedSpotIsReused() {
        ParkingLot lot = new ParkingLot(3, CENTS_PER_HOUR, clock);
        Ticket first = lot.park(car("KA-01"));
        lot.park(car("KA-02"));

        lot.unpark(first.id());
        Ticket third = lot.park(car("KA-03"));

        assertEquals("1-1", third.spotId());
    }

    @Test
    @DisplayName("a stay of two and a half hours is charged three hours")
    void chargesEachStartedHour() {
        ParkingLot lot = new ParkingLot(3, CENTS_PER_HOUR, clock);
        Ticket ticket = lot.park(car("KA-01"));
        clock.advance(Duration.ofMinutes(150));

        Receipt receipt = lot.unpark(ticket.id());

        assertEquals(600, receipt.feeCents());
        assertEquals(NINE_AM.plus(Duration.ofMinutes(150)), receipt.exitTime());
    }

    @Test
    @DisplayName("parking in a full lot throws NoSpotAvailableException")
    void fullLot() {
        ParkingLot lot = new ParkingLot(2, CENTS_PER_HOUR, clock);
        lot.park(car("KA-01"));
        lot.park(car("KA-02"));

        assertThrows(NoSpotAvailableException.class, () -> lot.park(car("KA-03")));
    }

    @Test
    @DisplayName("freeSpotCount goes down as cars park and up as they leave")
    void freeSpotCount() {
        ParkingLot lot = new ParkingLot(3, CENTS_PER_HOUR, clock);
        Ticket first = lot.park(car("KA-01"));
        lot.park(car("KA-02"));
        assertEquals(1, lot.freeSpotCount());

        lot.unpark(first.id());

        assertEquals(2, lot.freeSpotCount());
    }

    private static Vehicle car(String plate) {
        return new Vehicle(plate, VehicleType.CAR);
    }
}

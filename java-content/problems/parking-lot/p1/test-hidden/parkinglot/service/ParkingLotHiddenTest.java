package parkinglot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import parkinglot.ManualClock;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.exception.TicketNotFoundException;
import parkinglot.exception.VehicleAlreadyParkedException;
import parkinglot.model.Receipt;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;

@DisplayName("ParkingLot, part 1, hidden cases")
class ParkingLotHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final long CENTS_PER_HOUR = 200;

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final ParkingLot lot = new ParkingLot(2, CENTS_PER_HOUR, clock);

    @Test
    @DisplayName("a ten-minute stay is charged one full hour")
    void shortStayPaysOneHour() {
        assertEquals(200, feeFor(Duration.ofMinutes(10)));
    }

    @Test
    @DisplayName("a stay of exactly one hour is charged one hour")
    void exactHour() {
        assertEquals(200, feeFor(Duration.ofHours(1)));
    }

    @Test
    @DisplayName("a stay one minute over an hour is charged two hours")
    void oneMinuteOver() {
        assertEquals(400, feeFor(Duration.ofMinutes(61)));
    }

    @Test
    @DisplayName("a lot with a zero hourly rate charges nothing")
    void freeLot() {
        ParkingLot free = new ParkingLot(1, 0, clock);
        Ticket ticket = free.park(car("KA-01"));
        clock.advance(Duration.ofHours(3));

        assertEquals(0, free.unpark(ticket.id()).feeCents());
    }

    @Test
    @DisplayName("the same car cannot park twice while it is inside")
    void sameCarTwice() {
        lot.park(car("KA-01"));

        assertThrows(VehicleAlreadyParkedException.class, () -> lot.park(car("KA-01")));
        assertEquals(1, lot.freeSpotCount());
    }

    @Test
    @DisplayName("a car that has left can park again")
    void parkAgainAfterLeaving() {
        Ticket first = lot.park(car("KA-01"));
        lot.unpark(first.id());

        Ticket again = lot.park(car("KA-01"));

        assertEquals("1-1", again.spotId());
    }

    @Test
    @DisplayName("ticket ids are never reused, even after a car leaves")
    void ticketIdsAreUnique() {
        Ticket first = lot.park(car("KA-01"));
        lot.unpark(first.id());

        Ticket second = lot.park(car("KA-02"));

        assertNotEquals(first.id(), second.id());
        assertEquals("T2", second.id());
    }

    @Test
    @DisplayName("an unknown ticket id throws TicketNotFoundException")
    void unknownTicket() {
        lot.park(car("KA-01"));

        assertThrows(TicketNotFoundException.class, () -> lot.unpark("T99"));
        assertEquals(1, lot.freeSpotCount());
    }

    @Test
    @DisplayName("a ticket cannot be used to leave twice")
    void ticketUsedTwice() {
        Ticket ticket = lot.park(car("KA-01"));
        lot.unpark(ticket.id());

        assertThrows(TicketNotFoundException.class, () -> lot.unpark(ticket.id()));
    }

    @Test
    @DisplayName("a car turned away from a full lot changes nothing")
    void refusedCarChangesNothing() {
        lot.park(car("KA-01"));
        lot.park(car("KA-02"));

        assertThrows(NoSpotAvailableException.class, () -> lot.park(car("KA-03")));
        assertEquals(0, lot.freeSpotCount());
        assertThrows(TicketNotFoundException.class, () -> lot.unpark("T3"));
    }

    @Test
    @DisplayName("the receipt carries the ticket it closes")
    void receiptCarriesTicket() {
        Ticket ticket = lot.park(car("KA-01"));

        Receipt receipt = lot.unpark(ticket.id());

        assertSame(ticket, receipt.ticket());
    }

    @Test
    @DisplayName("a lot needs at least one spot")
    void needsASpot() {
        assertThrows(IllegalArgumentException.class, () -> new ParkingLot(0, CENTS_PER_HOUR, clock));
    }

    @Test
    @DisplayName("a negative hourly rate is rejected")
    void negativeRate() {
        assertThrows(IllegalArgumentException.class, () -> new ParkingLot(2, -1, clock));
    }

    @Test
    @DisplayName("parking a null vehicle fails fast with NullPointerException")
    void nullVehicle() {
        assertThrows(NullPointerException.class, () -> lot.park(null));
    }

    private long feeFor(Duration stay) {
        Ticket ticket = lot.park(car("KA-01"));
        clock.advance(stay);
        return lot.unpark(ticket.id()).feeCents();
    }

    private static Vehicle car(String plate) {
        return new Vehicle(plate, VehicleType.CAR);
    }
}

package parkinglot.service;

import java.time.Clock;
import parkinglot.model.Receipt;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;

/** Parks vehicles on one floor of numbered spots, issues tickets and charges by the started hour. */
public final class ParkingLot {

    public ParkingLot(int spotCount, long centsPerHour, Clock clock) {
        throw new UnsupportedOperationException(
                "Part 1: set up spots 1-1 to 1-" + spotCount + ", the hourly rate and the clock");
    }

    /** Gives the vehicle the lowest-numbered free spot and returns its ticket. */
    public Ticket park(Vehicle vehicle) {
        throw new UnsupportedOperationException(
                "Part 1: give the vehicle the lowest-numbered free spot and a ticket");
    }

    /** Frees the ticket's spot and returns the receipt with the fee. */
    public Receipt unpark(String ticketId) {
        throw new UnsupportedOperationException(
                "Part 1: free the spot and charge each started hour");
    }

    /** How many spots are free right now. */
    public int freeSpotCount() {
        throw new UnsupportedOperationException("Part 1: count the free spots");
    }
}

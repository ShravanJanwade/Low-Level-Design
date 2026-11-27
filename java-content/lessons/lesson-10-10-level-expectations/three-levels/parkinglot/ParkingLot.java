package parkinglot;

/** What every version of the lot offers, so the driver can run all three the same way. */
public interface ParkingLot {
    /** Parks the car in a free spot, or throws LotFullException. */
    Ticket park(String plate);

    /** Frees the spot on the ticket. */
    void unpark(Ticket ticket);
}

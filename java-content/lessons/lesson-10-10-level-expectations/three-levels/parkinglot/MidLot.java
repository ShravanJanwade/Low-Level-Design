package parkinglot;

import java.util.Objects;

/** Mid level: the same lot, made safe for several gates by one lock around each check-then-act. */
public final class MidLot implements ParkingLot {
    private final String[] plates; // guarded by this: the plate in each spot, or null while free
    private long nextTicketId = 1; // guarded by this

    public MidLot(int spots) {
        if (spots <= 0) {
            throw new IllegalArgumentException("spots must be positive: " + spots);
        }
        this.plates = new String[spots];
    }

    @Override
    public synchronized Ticket park(String plate) {
        Objects.requireNonNull(plate, "plate");
        for (int spot = 0; spot < plates.length; spot++) {
            if (plates[spot] == null) {
                plates[spot] = plate;
                return new Ticket(nextTicketId++, plate, spot);
            }
        }
        throw new LotFullException(plate);
    }

    @Override
    public synchronized void unpark(Ticket ticket) {
        Objects.requireNonNull(ticket, "ticket");
        int spot = ticket.spot();
        if (spot >= plates.length || !ticket.plate().equals(plates[spot])) {
            throw new IllegalArgumentException("Ticket " + ticket.id() + " does not match spot " + spot);
        }
        plates[spot] = null;
    }
}

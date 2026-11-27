package parkinglot;

import java.util.Objects;

/** Entry level: small, encapsulated and correct, for one thread at a time. */
public final class EntryLot implements ParkingLot {
    private final String[] plates; // the plate in each spot, or null while the spot is free
    private long nextTicketId = 1;

    public EntryLot(int spots) {
        if (spots <= 0) {
            throw new IllegalArgumentException("spots must be positive: " + spots);
        }
        this.plates = new String[spots];
    }

    @Override
    public Ticket park(String plate) {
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
    public void unpark(Ticket ticket) {
        Objects.requireNonNull(ticket, "ticket");
        int spot = ticket.spot();
        if (spot >= plates.length || !ticket.plate().equals(plates[spot])) {
            throw new IllegalArgumentException("Ticket " + ticket.id() + " does not match spot " + spot);
        }
        plates[spot] = null;
    }
}

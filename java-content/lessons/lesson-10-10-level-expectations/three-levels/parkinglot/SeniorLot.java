package parkinglot;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReferenceArray;

/** Senior level: each spot is claimed in one atomic step, so gates compete only when they reach for the same spot. */
public final class SeniorLot implements ParkingLot {
    private final AtomicReferenceArray<String> plates; // the plate in each spot, or null while free
    private final AtomicLong nextTicketId = new AtomicLong(1);

    public SeniorLot(int spots) {
        if (spots <= 0) {
            throw new IllegalArgumentException("spots must be positive: " + spots);
        }
        this.plates = new AtomicReferenceArray<>(spots);
    }

    @Override
    public Ticket park(String plate) {
        Objects.requireNonNull(plate, "plate");
        for (int spot = 0; spot < plates.length(); spot++) {
            if (plates.compareAndSet(spot, null, plate)) {
                return new Ticket(nextTicketId.getAndIncrement(), plate, spot);
            }
        }
        throw new LotFullException(plate);
    }

    @Override
    public void unpark(Ticket ticket) {
        Objects.requireNonNull(ticket, "ticket");
        int spot = ticket.spot();
        String parked = spot < plates.length() ? plates.get(spot) : null;
        if (!ticket.plate().equals(parked) || !plates.compareAndSet(spot, parked, null)) {
            throw new IllegalArgumentException("Ticket " + ticket.id() + " does not match spot " + spot);
        }
    }
}

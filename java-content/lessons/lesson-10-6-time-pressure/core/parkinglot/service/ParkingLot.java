package parkinglot.service;

import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import parkinglot.model.Ticket;
import parkinglot.repository.TicketRepository;

/** One floor of numbered spots: parks a car in the lowest free spot and lets it leave with its ticket. */
public final class ParkingLot {
    private final int spots;
    private final TicketRepository tickets;
    private int nextTicket = 1;

    public ParkingLot(int spots, TicketRepository tickets) {
        if (spots < 1) {
            throw new IllegalArgumentException("a lot needs at least one spot: " + spots);
        }
        this.spots = spots;
        this.tickets = Objects.requireNonNull(tickets, "tickets");
    }

    public Ticket park(String plate) {
        if (plate == null || plate.isBlank()) {
            throw new IllegalArgumentException("a plate is required");
        }
        int spot = lowestFreeSpot();
        Ticket ticket = new Ticket(nextTicket++, plate, spot);
        tickets.save(ticket);
        return ticket;
    }

    public void leave(int ticketNumber) {
        if (tickets.findByNumber(ticketNumber).isEmpty()) {
            throw new UnknownTicketException(ticketNumber);
        }
        tickets.delete(ticketNumber);
    }

    public int freeSpots() {
        return spots - tickets.findAll().size();
    }

    private int lowestFreeSpot() {
        Set<Integer> taken = tickets.findAll().stream().map(Ticket::spot).collect(Collectors.toSet());
        for (int spot = 1; spot <= spots; spot++) {
            if (!taken.contains(spot)) {
                return spot;
            }
        }
        throw new LotFullException(spots);
    }
}

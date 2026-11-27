package parkinglot.service;

import parkinglot.model.Ticket;
import parkinglot.repository.TicketRepository;

/** The walking skeleton: park and leave work end to end, but every car still lands in spot 1. */
public final class ParkingLot {
    private final int spots;
    private final TicketRepository tickets;
    private int nextTicket = 1;

    public ParkingLot(int spots, TicketRepository tickets) {
        this.spots = spots;
        this.tickets = tickets;
    }

    public Ticket park(String plate) {
        Ticket ticket = new Ticket(nextTicket++, plate, 1);
        tickets.save(ticket);
        return ticket;
    }

    public void leave(int ticketNumber) {
        tickets.delete(ticketNumber);
    }

    public int freeSpots() {
        return spots - tickets.findAll().size();
    }
}

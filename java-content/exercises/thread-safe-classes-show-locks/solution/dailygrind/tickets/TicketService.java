package dailygrind.tickets;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Sells festival seats. Each show has its own lock, so no show waits for another. */
public final class TicketService {
    private final Map<String, ShowSeats> shows; // built in the constructor and never changed
    private final TicketPrinter printer;

    public TicketService(Map<String, Integer> capacity, TicketPrinter printer) {
        this.printer = Objects.requireNonNull(printer, "printer");
        Map<String, ShowSeats> byShow = new HashMap<>();
        capacity.forEach((show, seats) -> byShow.put(show, new ShowSeats(show, seats)));
        this.shows = Map.copyOf(byShow);
    }

    /** Sells the seat and prints its ticket; false if the seat is already sold. */
    public boolean book(String show, int seat, String customer) {
        Objects.requireNonNull(customer, "customer");
        return seatsOf(show).sell(seat, customer, printer);
    }

    /** How many seats of the show are still for sale. */
    public int seatsLeft(String show) {
        return seatsOf(show).left();
    }

    private ShowSeats seatsOf(String show) {
        ShowSeats seats = shows.get(show);
        if (seats == null) {
            throw new IllegalArgumentException("No show called " + show);
        }
        return seats;
    }
}

package dailygrind.tickets;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Sells seats for the festival's shows. Correct, but one lock covers every show. */
public final class TicketService {
    private final Map<String, Integer> capacity;
    private final Map<String, Map<Integer, String>> sold = new HashMap<>(); // guarded by this
    private final TicketPrinter printer;

    public TicketService(Map<String, Integer> capacity, TicketPrinter printer) {
        this.capacity = Map.copyOf(capacity);
        this.printer = Objects.requireNonNull(printer, "printer");
        this.capacity.forEach(
                (show, seats) -> {
                    if (seats <= 0) {
                        throw new IllegalArgumentException(show + " needs at least one seat");
                    }
                    sold.put(show, new HashMap<>());
                });
    }

    /** Sells the seat and prints its ticket; false if the seat is already sold. */
    public synchronized boolean book(String show, int seat, String customer) {
        Objects.requireNonNull(customer, "customer");
        Map<Integer, String> seats = seatsOf(show);
        if (seat < 1 || seat > capacity.get(show)) {
            throw new IllegalArgumentException(show + " has no seat " + seat);
        }
        if (seats.containsKey(seat)) {
            return false;
        }
        seats.put(seat, customer);
        printer.print(new Ticket(show, seat, customer));
        return true;
    }

    /** How many seats of the show are still for sale. */
    public synchronized int seatsLeft(String show) {
        Map<Integer, String> seats = seatsOf(show);
        return capacity.get(show) - seats.size();
    }

    private Map<Integer, String> seatsOf(String show) {
        Map<Integer, String> seats = sold.get(show);
        if (seats == null) {
            throw new IllegalArgumentException("No show called " + show);
        }
        return seats;
    }
}

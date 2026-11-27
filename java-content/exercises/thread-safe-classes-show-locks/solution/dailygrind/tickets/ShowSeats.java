package dailygrind.tickets;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** One show's seats. Thread-safe: its methods hold this object's lock, one lock per show. */
final class ShowSeats {
    private final String show;
    private final int capacity;
    private final Map<Integer, String> holders = new HashMap<>(); // guarded by this

    ShowSeats(String show, int capacity) {
        this.show = Objects.requireNonNull(show, "show");
        if (capacity <= 0) {
            throw new IllegalArgumentException(show + " needs at least one seat");
        }
        this.capacity = capacity;
    }

    /** Sells the seat and prints its ticket, all under this show's lock; false if it is taken. */
    synchronized boolean sell(int seat, String customer, TicketPrinter printer) {
        if (seat < 1 || seat > capacity) {
            throw new IllegalArgumentException(show + " has no seat " + seat);
        }
        if (holders.putIfAbsent(seat, customer) != null) {
            return false;
        }
        printer.print(new Ticket(show, seat, customer));
        return true;
    }

    synchronized int left() {
        return capacity - holders.size();
    }
}

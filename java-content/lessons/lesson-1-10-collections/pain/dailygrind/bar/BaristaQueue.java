package dailygrind.bar;

import java.util.ArrayList;
import java.util.List;

/** Tickets waiting at the bar, kept in an ArrayList in arrival order. */
public class BaristaQueue {
    private final List<Ticket> tickets = new ArrayList<>();

    public void add(Ticket ticket) {
        tickets.add(ticket);
    }

    /** Hands the oldest ticket to a barista. */
    public Ticket next() {
        return tickets.remove(0); // shifts every other ticket one place left
    }

    /** The pickup screen reads the list directly. */
    public List<Ticket> tickets() {
        return tickets;
    }
}

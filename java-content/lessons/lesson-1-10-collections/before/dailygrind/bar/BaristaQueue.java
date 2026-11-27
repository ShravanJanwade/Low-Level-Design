package dailygrind.bar;

import java.util.ArrayList;
import java.util.List;

/** Tickets waiting at the bar, kept in an ArrayList that the screen reads directly. */
public class BaristaQueue {
    private final List<Ticket> tickets = new ArrayList<>();

    public void add(Ticket ticket) {
        tickets.add(ticket);
    }

    public Ticket next() {
        return tickets.remove(0);
    }

    public List<Ticket> tickets() {
        return tickets;
    }
}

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
        for (int i = 0; i < tickets.size(); i++) {
            if (tickets.get(i).rush()) {
                return tickets.remove(i);
            }
        }
        return tickets.remove(0);
    }

    public List<Ticket> tickets() {
        return tickets;
    }
}

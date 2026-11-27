package dailygrind.rail;

import java.util.ArrayList;
import java.util.List;

/** The barista's screen: every ticket on the rail, oldest first. */
public final class KitchenScreen {
    public List<String> lines(TicketRail rail) {
        List<String> lines = new ArrayList<>();
        Ticket[] slots = rail.slots();
        for (int i = 0; i < rail.count(); i++) {
            Ticket ticket = slots[(rail.head() + i) % slots.length];
            lines.add("#" + ticket.number() + " " + ticket.drink());
        }
        return lines;
    }
}

package dailygrind.rail;

import java.util.ArrayList;
import java.util.List;

/** The barista's screen: every ticket on the rail, oldest first. */
public final class KitchenScreen {
    public List<String> lines(TicketRail rail) {
        List<String> lines = new ArrayList<>();
        for (Ticket ticket : rail.tickets()) {
            lines.add("#" + ticket.number() + " " + ticket.drink());
        }
        return lines;
    }
}

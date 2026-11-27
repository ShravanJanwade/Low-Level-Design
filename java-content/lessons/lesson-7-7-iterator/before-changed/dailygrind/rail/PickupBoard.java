package dailygrind.rail;

import java.util.StringJoiner;

/** The board customers watch: ticket numbers in the order they will be called. */
public final class PickupBoard {
    public String line(TicketRail rail) {
        StringJoiner numbers = new StringJoiner(", ", "Next up: ", "");
        for (Ticket ticket : rail.tickets()) {
            numbers.add(String.valueOf(ticket.number()));
        }
        return numbers.toString();
    }
}

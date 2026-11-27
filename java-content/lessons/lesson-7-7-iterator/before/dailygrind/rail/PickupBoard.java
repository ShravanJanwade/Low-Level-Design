package dailygrind.rail;

import java.util.StringJoiner;

/** The board customers watch: ticket numbers in the order they will be called. */
public final class PickupBoard {
    public String line(TicketRail rail) {
        StringJoiner numbers = new StringJoiner(", ", "Next up: ", "");
        Ticket[] slots = rail.slots();
        for (int i = 0; i < rail.count(); i++) {
            numbers.add(String.valueOf(slots[(rail.head() + i) % slots.length].number()));
        }
        return numbers.toString();
    }
}

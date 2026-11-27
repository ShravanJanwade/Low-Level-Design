package dailygrind.rail;

import java.util.ConcurrentModificationException;

/** Walks a rail whose newest ticket has wrapped around, then changes it during a loop. */
public class Main {
    public static void main(String[] args) {
        TicketRail rail = new TicketRail(4);
        rail.add(new Ticket(11, "latte"));
        rail.add(new Ticket(12, "mocha"));
        rail.add(new Ticket(13, "americano"));
        rail.takeNext();
        rail.add(new Ticket(14, "flat white"));
        rail.add(new Ticket(15, "tea"));

        for (Ticket ticket : rail) {
            System.out.println("#" + ticket.number() + " " + ticket.drink());
        }

        try {
            for (Ticket ticket : rail) {
                if (ticket.number() == 12) {
                    rail.takeNext();
                }
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("Stopped: " + e.getMessage());
        }
    }
}

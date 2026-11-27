package dailygrind.tickets;

import java.util.Map;

/** Sells a few festival seats and prints their tickets. */
public class Main {
    public static void main(String[] args) {
        TicketPrinter printer =
                ticket ->
                        System.out.println(
                                "Ticket: " + ticket.show() + " seat " + ticket.seat()
                                        + " for " + ticket.customer());
        TicketService service = new TicketService(Map.of("jazz", 40, "poetry", 30), printer);

        service.book("jazz", 1, "Ana");
        service.book("poetry", 1, "Ben");
        System.out.println("Cy asks for jazz seat 1: " + service.book("jazz", 1, "Cy"));
        System.out.println("Jazz seats left: " + service.seatsLeft("jazz"));
        System.out.println("Poetry seats left: " + service.seatsLeft("poetry"));
    }
}

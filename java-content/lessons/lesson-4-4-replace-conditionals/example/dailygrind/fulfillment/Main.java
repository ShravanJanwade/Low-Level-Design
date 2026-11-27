package dailygrind.fulfillment;

import java.util.List;

/** The same orders as before: three are fulfilled, and the unknown code is stopped at the door. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        WaitBoard board = new WaitBoard();
        TicketPrinter printer = new TicketPrinter();
        List<Order> orders = List.of(
                new Order(1, 450, Fulfillments.fromCode("PICKUP")),
                new Order(2, 1000, Fulfillments.fromCode("TABLE")),
                new Order(3, 1200, Fulfillments.fromCode("DELIVERY")));
        for (Order order : orders) {
            System.out.println(printer.header(order) + ", ready in " + board.minutes(order)
                    + " min, total " + checkout.totalCents(order));
        }

        try {
            Fulfillments.fromCode("CURBSIDE");
        } catch (IllegalArgumentException e) {
            System.out.println("rejected at the door: " + e.getMessage());
        }
    }
}

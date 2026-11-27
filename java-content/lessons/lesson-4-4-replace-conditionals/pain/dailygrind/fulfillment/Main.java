package dailygrind.fulfillment;

import java.util.List;

/** Three orders the café knows how to fulfill, and one from the new app that it does not. */
public class Main {
    public static void main(String[] args) {
        Checkout checkout = new Checkout();
        WaitBoard board = new WaitBoard();
        TicketPrinter printer = new TicketPrinter();
        List<Order> orders = List.of(
                new Order(1, 450, "PICKUP"),
                new Order(2, 1000, "TABLE"),
                new Order(3, 1200, "DELIVERY"),
                new Order(4, 450, "CURBSIDE"));
        for (Order order : orders) {
            String line = printer.header(order) + ", ready in " + board.minutes(order) + " min";
            try {
                System.out.println(line + ", total " + checkout.totalCents(order));
            } catch (IllegalArgumentException e) {
                System.out.println(line + ", " + e.getMessage());
            }
        }
    }
}

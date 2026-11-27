package dailygrind.fulfillment;

/** Prints the first line of the barista's ticket. */
public class TicketPrinter {
    public String header(Order order) {
        return "#" + order.number() + " " + order.fulfillment().label();
    }
}

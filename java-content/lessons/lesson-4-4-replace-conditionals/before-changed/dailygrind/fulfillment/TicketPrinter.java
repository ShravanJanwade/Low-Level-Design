package dailygrind.fulfillment;

/** Prints the first line of the barista's ticket. */
public class TicketPrinter {
    public String header(Order order) {
        String label = switch (order.fulfillment()) {
            case "PICKUP" -> "Counter pickup";
            case "TABLE" -> "Table service";
            case "DELIVERY" -> "Courier delivery";
            case "CURBSIDE" -> "Curbside";
            default -> "?";
        };
        return "#" + order.number() + " " + label;
    }
}

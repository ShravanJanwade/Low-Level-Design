package dailygrind.fulfillment;

/** Shows customers how many minutes until their order is ready. */
public class WaitBoard {
    public int minutes(Order order) {
        return switch (order.fulfillment()) {
            case "PICKUP" -> 5;
            case "TABLE" -> 8;
            case "DELIVERY" -> 25;
            case "CURBSIDE" -> 10;
            default -> 5;
        };
    }
}

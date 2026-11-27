package dailygrind.fulfillment;

/** Turns a fulfillment code from the ordering app into its object: the one switch left. */
public final class Fulfillments {
    private Fulfillments() {}

    public static Fulfillment fromCode(String code) {
        return switch (code) {
            case "PICKUP" -> new CounterPickup();
            case "TABLE" -> new TableService();
            case "DELIVERY" -> new Delivery();
            case "CURBSIDE" -> new Curbside();
            default -> throw new IllegalArgumentException("Unknown fulfillment: " + code);
        };
    }
}

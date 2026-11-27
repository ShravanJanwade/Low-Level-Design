package dailygrind.intake;

/** The end of every intake chain: an order that gets this far goes to the kitchen. */
public final class Kitchen extends OrderHandler {
    @Override
    public String handle(Order order) {
        return "#" + order.number() + " sent to the kitchen";
    }
}

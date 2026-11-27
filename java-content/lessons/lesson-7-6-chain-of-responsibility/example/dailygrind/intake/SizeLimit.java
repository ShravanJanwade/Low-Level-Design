package dailygrind.intake;

/** Rejects orders with more items than one barista can make at once. */
public final class SizeLimit extends OrderHandler {
    private final int maxItems;

    public SizeLimit(int maxItems) {
        this.maxItems = maxItems;
    }

    @Override
    public String handle(Order order) {
        if (order.items().size() > maxItems) {
            return "#" + order.number() + " rejected: more than " + maxItems + " items";
        }
        return passOn(order);
    }
}

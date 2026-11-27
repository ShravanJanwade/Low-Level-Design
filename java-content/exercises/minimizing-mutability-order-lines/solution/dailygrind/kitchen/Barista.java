package dailygrind.kitchen;

/** Makes the drinks and moves orders along the bar through the order's own methods. */
public final class Barista {
    public void make(Order order) {
        order.startBrewing();
        order.markReady();
    }
}

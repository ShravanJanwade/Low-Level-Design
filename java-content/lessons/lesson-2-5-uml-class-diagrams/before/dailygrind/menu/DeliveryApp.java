package dailygrind.menu;

/** Orders that arrive from the delivery app. They count as sales too. */
public class DeliveryApp {
    public long accept(Drink drink) {
        Drink.sold++;
        return drink.priceCents;
    }
}

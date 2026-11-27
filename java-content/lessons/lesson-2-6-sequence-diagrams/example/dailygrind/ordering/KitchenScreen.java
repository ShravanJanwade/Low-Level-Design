package dailygrind.ordering;

/** The screen above the bar that shows baristas what to make next. */
public final class KitchenScreen {
    public void queue(String drink, String customer) {
        System.out.println("Kitchen screen: " + drink + " for " + customer);
    }
}

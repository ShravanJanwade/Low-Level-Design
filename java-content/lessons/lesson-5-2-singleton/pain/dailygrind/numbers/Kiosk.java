package dailygrind.numbers;

/** Takes orders at the self-order screen by the door. */
public final class Kiosk {
    private final OrderNumbers numbers = new OrderNumbers();

    public String takeOrder(String drink) {
        return "Kiosk: order #" + numbers.next() + ", " + drink;
    }
}

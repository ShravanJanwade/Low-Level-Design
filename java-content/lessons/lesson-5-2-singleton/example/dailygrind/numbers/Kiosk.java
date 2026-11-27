package dailygrind.numbers;

/** Takes orders at the self-order screen, numbered by the same shared counter. */
public final class Kiosk {
    public String takeOrder(String drink) {
        return "Kiosk: order #" + OrderNumbers.getInstance().next() + ", " + drink;
    }
}

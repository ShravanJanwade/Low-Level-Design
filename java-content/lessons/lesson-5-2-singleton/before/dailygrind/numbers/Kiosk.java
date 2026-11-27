package dailygrind.numbers;

/** Takes orders at the self-order screen by the door. */
public final class Kiosk {
    public String takeOrder(String drink) {
        return "Kiosk: order #" + OrderNumbers.getInstance().next() + ", " + drink;
    }
}

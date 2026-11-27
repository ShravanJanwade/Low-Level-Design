package dailygrind.numbers;

/** Takes orders at the counter. */
public final class Register {
    public String takeOrder(String drink) {
        return "Register: order #" + OrderNumbers.getInstance().next() + ", " + drink;
    }
}

package dailygrind.numbers;

/** Takes orders at the counter. */
public final class Register {
    private final OrderNumbers numbers = new OrderNumbers();

    public String takeOrder(String drink) {
        return "Register: order #" + numbers.next() + ", " + drink;
    }
}

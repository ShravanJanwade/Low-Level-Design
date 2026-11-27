package dailygrind.numbers;

import java.util.Objects;

/** Takes orders at the self-order screen, numbered by the counter it was given. */
public final class Kiosk {
    private final OrderNumbers numbers;

    public Kiosk(OrderNumbers numbers) {
        this.numbers = Objects.requireNonNull(numbers, "numbers");
    }

    public String takeOrder(String drink) {
        return "Kiosk: order #" + numbers.next() + ", " + drink;
    }
}

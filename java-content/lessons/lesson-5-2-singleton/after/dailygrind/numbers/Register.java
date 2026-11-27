package dailygrind.numbers;

import java.util.Objects;

/** Takes orders at the counter, numbered by the counter it was given. */
public final class Register {
    private final OrderNumbers numbers;

    public Register(OrderNumbers numbers) {
        this.numbers = Objects.requireNonNull(numbers, "numbers");
    }

    public String takeOrder(String drink) {
        return "Register: order #" + numbers.next() + ", " + drink;
    }
}

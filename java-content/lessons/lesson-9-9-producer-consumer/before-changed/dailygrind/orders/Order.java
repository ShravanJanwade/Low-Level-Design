package dailygrind.orders;

import java.util.Objects;

/** One drink order on its way from the till to the barista. */
public record Order(int number, String drink) {
    public Order {
        Objects.requireNonNull(drink, "drink");
    }

    @Override
    public String toString() {
        return "#" + number + " " + drink;
    }
}

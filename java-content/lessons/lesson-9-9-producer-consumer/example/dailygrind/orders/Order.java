package dailygrind.orders;

import java.util.Objects;

/** One drink order on its way from the till to the barista. */
public record Order(int number, String drink) {
    /** The poison pill: not a real order, but the till's sign that no more are coming. */
    public static final Order CLOSED = new Order(0, "closed");

    public Order {
        Objects.requireNonNull(drink, "drink");
    }

    @Override
    public String toString() {
        return "#" + number + " " + drink;
    }
}

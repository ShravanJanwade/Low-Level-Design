package dailygrind.channels;

import java.util.Objects;

/** An order: how many drinks, what they cost, and the channel the customer orders through. */
public record Order(int drinks, long drinksCents, OrderChannel channel) {
    public Order {
        if (drinks <= 0) {
            throw new IllegalArgumentException("An order needs at least one drink");
        }
        Objects.requireNonNull(channel, "channel");
    }
}

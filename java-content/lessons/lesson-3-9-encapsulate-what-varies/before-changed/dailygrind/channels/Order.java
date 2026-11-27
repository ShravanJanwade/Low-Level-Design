package dailygrind.channels;

import java.util.Set;

/** An order: how many drinks, what they cost, and how the customer orders it. */
public record Order(int drinks, long drinksCents, String channel) {
    private static final Set<String> CHANNELS = Set.of("HERE", "TO_GO", "DELIVERY", "CATERING");

    public Order {
        if (drinks <= 0) {
            throw new IllegalArgumentException("An order needs at least one drink");
        }
        if (!CHANNELS.contains(channel)) {
            throw new IllegalArgumentException("Unknown channel: " + channel);
        }
    }
}

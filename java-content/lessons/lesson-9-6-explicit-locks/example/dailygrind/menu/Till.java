package dailygrind.menu;

import java.util.Objects;
import java.util.OptionalLong;
import java.util.concurrent.TimeUnit;

/** Rings up drinks, and never keeps a customer waiting more than 50 ms for a price. */
public final class Till {
    private static final long PATIENCE_MS = 50;

    private final MenuPrices prices;

    public Till(MenuPrices prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    /** "latte: 450", or a message to try again while prices are being changed. */
    public String ring(String item) throws InterruptedException {
        OptionalLong cents = prices.tryPriceOf(item, PATIENCE_MS, TimeUnit.MILLISECONDS);
        if (cents.isEmpty()) {
            return item + ": prices updating, try again";
        }
        return item + ": " + cents.getAsLong();
    }
}

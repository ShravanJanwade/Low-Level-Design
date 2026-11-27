package dailygrind.sourcing;

import java.util.Objects;

/** One roaster's price for the beans asked about. */
public record Quote(String roaster, long priceCents) {
    public Quote {
        Objects.requireNonNull(roaster, "roaster");
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative: " + priceCents);
        }
    }
}

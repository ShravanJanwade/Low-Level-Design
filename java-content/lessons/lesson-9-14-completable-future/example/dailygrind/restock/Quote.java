package dailygrind.restock;

import java.util.Objects;

/** A roaster's price for some kilos of one bean. */
public record Quote(String bean, int kilos, long priceCents) {
    public Quote {
        Objects.requireNonNull(bean, "bean");
        if (kilos <= 0) {
            throw new IllegalArgumentException("Order at least one kilo: " + kilos);
        }
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative: " + priceCents);
        }
    }
}

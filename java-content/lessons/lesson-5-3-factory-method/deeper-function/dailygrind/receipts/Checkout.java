package dailygrind.receipts;

import java.util.Objects;
import java.util.function.LongFunction;

/** Finishes an order with the receipt maker it was given: a factory object instead of a subclass. */
public final class Checkout {
    private static final long TAX_PERCENT = 8;

    private final LongFunction<Receipt> receipts;

    public Checkout(LongFunction<Receipt> receipts) {
        this.receipts = Objects.requireNonNull(receipts, "receipts");
    }

    public String finish(long subtotalCents) {
        if (subtotalCents < 0) {
            throw new IllegalArgumentException("Subtotal cannot be negative: " + subtotalCents);
        }
        long totalCents = subtotalCents + subtotalCents * TAX_PERCENT / 100;
        return receipts.apply(totalCents).deliver();
    }
}

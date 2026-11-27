package dailygrind.receipts;

import java.util.List;
import java.util.Objects;

/** The numbers for one order, in cents: what the calculator hands to everyone else. */
public record Bill(List<OrderLine> lines, long subtotalCents, long taxCents) {
    public Bill {
        lines = List.copyOf(Objects.requireNonNull(lines, "lines"));
    }

    public long totalCents() {
        return subtotalCents + taxCents;
    }
}

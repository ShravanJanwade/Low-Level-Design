package dailygrind.ordering;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** One customer's order: its lines, its total, and whether it has been paid. */
public final class Order {
    private final int ticket;
    private final List<LineItem> lines = new ArrayList<>();
    private boolean paid;

    public Order(int ticket) {
        this.ticket = ticket;
    }

    public void add(LineItem line) {
        if (paid) {
            throw new IllegalStateException("order " + ticket + " is already paid");
        }
        lines.add(Objects.requireNonNull(line, "line"));
    }

    public long totalCents() {
        long total = 0;
        for (LineItem line : lines) {
            total += line.totalCents();
        }
        return total;
    }

    public boolean pay(PaymentMethod method) {
        if (paid) {
            throw new IllegalStateException("order " + ticket + " is already paid");
        }
        paid = method.charge(totalCents());
        return paid;
    }

    public int ticket() {
        return ticket;
    }
}

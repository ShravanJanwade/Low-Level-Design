package dailygrind.till;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's order. It creates its own lines and adds up its own total. */
public final class Order {
    private static final int BULK_DRINKS = 5;
    private static final long BULK_PERCENT_PAID = 90;
    private static final long PERCENT = 100;

    private final String customer;
    private final List<OrderLine> lines = new ArrayList<>();

    public Order(String customer) {
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public void add(MenuItem item, Size size) {
        lines.add(new OrderLine(item, size));
    }

    public long totalCents() {
        long subtotal = lines.stream().mapToLong(OrderLine::priceCents).sum();
        return lines.size() >= BULK_DRINKS ? subtotal * BULK_PERCENT_PAID / PERCENT : subtotal;
    }

    public String customer() {
        return customer;
    }

    public List<OrderLine> lines() {
        return List.copyOf(lines);
    }
}

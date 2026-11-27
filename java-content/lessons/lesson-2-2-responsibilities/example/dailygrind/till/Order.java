package dailygrind.till;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's order. It creates its own lines and adds up its own total. */
public final class Order {
    private final String customer;
    private final List<OrderLine> lines = new ArrayList<>();

    public Order(String customer) {
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public void add(MenuItem item, Size size) {
        lines.add(new OrderLine(item, size));
    }

    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::priceCents).sum();
    }

    public String customer() {
        return customer;
    }

    public List<OrderLine> lines() {
        return List.copyOf(lines);
    }
}

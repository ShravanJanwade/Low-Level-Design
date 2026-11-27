package dailygrind.ordering;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's order: the drinks they chose and the total. */
public final class Order {
    private final String customerName;
    private final List<OrderLine> lines = new ArrayList<>();

    public Order(String customerName) {
        this.customerName = Objects.requireNonNull(customerName, "customerName");
    }

    public void add(MenuItem item, Size size) {
        lines.add(new OrderLine(item, size));
    }

    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::priceCents).sum();
    }

    public String customerName() {
        return customerName;
    }

    public List<OrderLine> lines() {
        return List.copyOf(lines);
    }
}

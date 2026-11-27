package dailygrind.ordering;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's order: the drinks they chose, the total, and whether the barista has made it. */
public final class Order {
    private final String customerName;
    private final List<OrderLine> lines = new ArrayList<>();
    private boolean ready;

    public Order(String customerName) {
        this.customerName = Objects.requireNonNull(customerName, "customerName");
    }

    public void add(MenuItem item, Size size, boolean oatMilk) {
        lines.add(new OrderLine(item, size, oatMilk));
    }

    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::priceCents).sum();
    }

    public void markReady() {
        ready = true;
    }

    public boolean isReady() {
        return ready;
    }

    public String customerName() {
        return customerName;
    }

    public List<OrderLine> lines() {
        return List.copyOf(lines);
    }
}

package dailygrind.discounts;

import java.util.List;

/** A customer's order, with the questions a discount is allowed to ask about it. */
public final class Order {
    private final List<OrderLine> lines;

    public Order(List<OrderLine> lines) {
        this.lines = List.copyOf(lines);
    }

    public List<OrderLine> lines() {
        return lines;
    }

    public long subtotalCents() {
        return lines.stream().mapToLong(OrderLine::amountCents).sum();
    }

    /** How many items of this category the order holds, counting quantities, not lines. */
    public int quantityOf(Category category) {
        return lines.stream()
                .filter(line -> line.category() == category)
                .mapToInt(OrderLine::quantity)
                .sum();
    }
}

package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's order. Its total is still a double: replace it with Money. */
public final class Order {
    private final String number;
    private final List<Double> lineTotals = new ArrayList<>();

    public Order(String number) {
        this.number = Objects.requireNonNull(number, "number");
    }

    public String number() {
        return number;
    }

    public void add(MenuItem item, int quantity) {
        if (quantity < 1) {
            throw new IllegalArgumentException("Order at least one " + item.name());
        }
        lineTotals.add(item.price() * quantity);
    }

    public double total() {
        double total = 0;
        for (double line : lineTotals) {
            total += line;
        }
        return total;
    }
}

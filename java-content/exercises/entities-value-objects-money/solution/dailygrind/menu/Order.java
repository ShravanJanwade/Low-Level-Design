package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's order, totaled in Money. */
public final class Order {
    private final String number;
    private final List<Money> lineTotals = new ArrayList<>();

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
        lineTotals.add(item.price().times(quantity));
    }

    public Money total() {
        Money total = Money.ofCents(0);
        for (Money line : lineTotals) {
            total = total.plus(line);
        }
        return total;
    }
}

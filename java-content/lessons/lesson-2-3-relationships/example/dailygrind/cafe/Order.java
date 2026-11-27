package dailygrind.cafe;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** One customer's order. It knows its customer, owns its lines, and uses a payment method. */
public final class Order {
    private final Customer customer;
    private final List<OrderLine> lines = new ArrayList<>();

    public Order(Customer customer) {
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public void add(MenuItem item, int quantity) {
        lines.add(new OrderLine(item, quantity));
    }

    public long totalCents() {
        long total = 0;
        for (OrderLine line : lines) {
            total += line.subtotalCents();
        }
        return total;
    }

    public String pay(PaymentMethod payment) {
        return customer.name() + " paid " + payment.charge(totalCents());
    }
}

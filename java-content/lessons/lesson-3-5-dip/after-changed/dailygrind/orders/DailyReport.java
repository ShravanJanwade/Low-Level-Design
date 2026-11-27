package dailygrind.orders;

import java.util.Objects;

/** Totals the day's sales from whatever OrderRepository it is given. */
public class DailyReport {
    private final OrderRepository repository;

    public DailyReport(OrderRepository repository) {
        this.repository = Objects.requireNonNull(repository, "repository");
    }

    public int orderCount() {
        return repository.findAll().size();
    }

    public long totalCents() {
        long total = 0;
        for (Order order : repository.findAll()) {
            total += order.priceCents();
        }
        return total;
    }
}

package dailygrind.reports;

import java.util.List;

/** Cups sold per drink, as plain text for the till screen. */
public final class SalesTextReport implements Report {
    private final List<Tally> sales;

    public SalesTextReport(List<Tally> sales) {
        this.sales = List.copyOf(sales);
    }

    @Override
    public String render() {
        StringBuilder out = new StringBuilder("SALES");
        long total = 0;
        for (Tally sale : sales) {
            out.append('\n').append(sale.item()).append(": ").append(sale.count());
            total += sale.count();
        }
        return out.append("\nTotal: ").append(total).toString();
    }
}

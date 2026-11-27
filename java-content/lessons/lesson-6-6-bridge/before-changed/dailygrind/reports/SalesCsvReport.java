package dailygrind.reports;

import java.util.List;

/** Cups sold per drink, as comma-separated values for the accountant. */
public final class SalesCsvReport implements Report {
    private final List<Tally> sales;

    public SalesCsvReport(List<Tally> sales) {
        this.sales = List.copyOf(sales);
    }

    @Override
    public String render() {
        StringBuilder out = new StringBuilder("item;count");
        long total = 0;
        for (Tally sale : sales) {
            out.append('\n').append(sale.item()).append(';').append(sale.count());
            total += sale.count();
        }
        return out.append("\nTotal;").append(total).toString();
    }
}

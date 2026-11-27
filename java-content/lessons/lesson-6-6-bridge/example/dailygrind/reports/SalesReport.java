package dailygrind.reports;

import java.util.List;

/** Cups sold per drink, with a total at the end, in whatever format it is given. */
public final class SalesReport extends Report {
    private final List<Tally> sales;

    public SalesReport(ReportFormat format, List<Tally> sales) {
        super(format);
        this.sales = List.copyOf(sales);
    }

    @Override
    public String render() {
        StringBuilder out = new StringBuilder(format().title("Sales"));
        long total = 0;
        for (Tally sale : sales) {
            out.append('\n').append(format().row(sale.item(), sale.count()));
            total += sale.count();
        }
        return out.append('\n').append(format().row("Total", total)).toString();
    }
}

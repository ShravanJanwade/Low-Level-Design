package dailygrind.reports;

import java.util.List;

/** Units left per ingredient, flagging anything at or below the reorder level. */
public final class StockReport extends Report {
    private static final long REORDER_LEVEL = 3;

    private final List<Tally> stock;

    public StockReport(ReportFormat format, List<Tally> stock) {
        super(format);
        this.stock = List.copyOf(stock);
    }

    @Override
    public String render() {
        StringBuilder out = new StringBuilder(format().title("Stock"));
        for (Tally item : stock) {
            String label = item.count() <= REORDER_LEVEL ? item.item() + " (reorder)" : item.item();
            out.append('\n').append(format().row(label, item.count()));
        }
        return out.toString();
    }
}

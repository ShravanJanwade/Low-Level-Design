package dailygrind.reports;

import java.util.List;

/** Units left per ingredient, as comma-separated values, flagging anything to reorder. */
public final class StockCsvReport implements Report {
    private static final long REORDER_LEVEL = 3;

    private final List<Tally> stock;

    public StockCsvReport(List<Tally> stock) {
        this.stock = List.copyOf(stock);
    }

    @Override
    public String render() {
        StringBuilder out = new StringBuilder("item;count");
        for (Tally item : stock) {
            String label = item.count() <= REORDER_LEVEL ? item.item() + " (reorder)" : item.item();
            out.append('\n').append(label).append(';').append(item.count());
        }
        return out.toString();
    }
}

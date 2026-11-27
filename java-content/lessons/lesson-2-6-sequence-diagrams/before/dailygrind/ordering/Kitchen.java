package dailygrind.ordering;

/** Makes drinks. It takes stock as it goes, and is the last link in the chain. */
public final class Kitchen {
    private final StockRoom stock;

    public Kitchen(StockRoom stock) {
        this.stock = stock;
    }

    public String prepare(String customer, String drink) {
        if (!stock.take(drink)) {
            return "Out of " + drink + ", but " + customer + " was already charged";
        }
        return drink + " for " + customer;
    }
}

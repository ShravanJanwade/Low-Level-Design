package dailygrind.ordering;

/** Takes orders at the counter. It checks stock, then hands the order down the chain. */
public final class Till {
    private final StockRoom stock;
    private final CardTerminal terminal;

    public Till(StockRoom stock, CardTerminal terminal) {
        this.stock = stock;
        this.terminal = terminal;
    }

    public String placeOrder(String customer, String drink, long cents) {
        if (!stock.take(drink)) {
            return "Out of " + drink + "; " + customer + " was not charged";
        }
        return terminal.charge(customer, drink, cents);
    }
}

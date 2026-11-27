package dailygrind.ordering;

import java.util.Objects;

/** Places an order by calling each collaborator in turn. The whole sequence lives in one method. */
public final class OrderService {
    private final StockRoom stock;
    private final CardTerminal terminal;
    private final Kitchen kitchen;

    public OrderService(StockRoom stock, CardTerminal terminal, Kitchen kitchen) {
        this.stock = Objects.requireNonNull(stock, "stock");
        this.terminal = Objects.requireNonNull(terminal, "terminal");
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
    }

    public String placeOrder(String customer, String drink, long cents) {
        terminal.charge(customer, cents);
        if (!stock.take(drink)) {
            return "Out of " + drink + ", but " + customer + " was already charged";
        }
        return kitchen.prepare(customer, drink);
    }
}

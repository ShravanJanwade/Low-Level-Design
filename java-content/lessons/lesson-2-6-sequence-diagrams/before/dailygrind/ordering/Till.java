package dailygrind.ordering;

/** Takes orders at the counter. Everything after the first call happens further down the chain. */
public final class Till {
    private final CardTerminal terminal;

    public Till(CardTerminal terminal) {
        this.terminal = terminal;
    }

    public String placeOrder(String customer, String drink, long cents) {
        return terminal.charge(customer, drink, cents);
    }
}

package dailygrind.checkout;

/** Gives money back for a returned order, through a card terminal it creates for itself. */
public class RefundDesk {
    private final CardTerminal terminal = new CardTerminal();

    public String refund(String reference, long cents) {
        terminal.refund(reference, cents);
        return "REFUNDED " + cents + " (" + reference + ")";
    }
}

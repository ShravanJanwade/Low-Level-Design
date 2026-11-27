package dailygrind.checkout;

/** Connects PaymentGateway to the card terminal by the till. */
public class CardTerminalGateway implements PaymentGateway {
    private final CardTerminal terminal = new CardTerminal();

    @Override
    public String charge(long cents) {
        return terminal.charge(cents);
    }

    @Override
    public void refund(String reference, long cents) {
        terminal.refund(reference, cents);
    }
}

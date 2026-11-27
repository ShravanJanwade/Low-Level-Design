package dailygrind.payments;

/** Gives money back for returned drinks, through the terminal the shift is using. */
public class RefundDesk {
    public void refund(CardTerminal terminal, String approval, long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("Nothing to refund");
        }
        terminal.refund(approval, cents);
    }
}

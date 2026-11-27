package dailygrind.preorders;

import java.io.IOException;
import java.util.Optional;

/** Prints receipts on the till's printer. Its error handling hides more than it shows. */
public final class ReceiptPrinter {
    private final TillConnection till;

    public ReceiptPrinter(TillConnection till) {
        this.till = till;
    }

    public boolean print(PreOrder order) {
        try {
            till.send("RECEIPT;" + order.id() + ";" + order.drink());
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    public void reprint(PreOrder order) {
        try {
            till.send("REPRINT;" + order.id());
        } catch (IOException e) {
            throw new OrderSystemDownException("The receipt printer is unavailable");
        }
    }

    public Optional<String> lastReceipt(String id) {
        try {
            return Optional.of(till.read("RECEIPT;" + id));
        } catch (Exception e) {
            return Optional.empty();
        }
    }
}

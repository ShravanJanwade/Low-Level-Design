package dailygrind.office;

import java.util.Objects;

/** Prints receipts at the counter. It depends on the one role it uses. */
public class ReceiptDesk {
    private final Printer printer;

    public ReceiptDesk(Printer printer) {
        this.printer = Objects.requireNonNull(printer, "printer");
    }

    public String printReceipt(String order) {
        return printer.print("receipt for " + order);
    }
}

package dailygrind.office;

import java.util.Objects;

/** Prints receipts at the counter. It only ever prints. */
public class ReceiptDesk {
    private final Machine machine;

    public ReceiptDesk(Machine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public String printReceipt(String order) {
        return machine.print("receipt for " + order);
    }
}

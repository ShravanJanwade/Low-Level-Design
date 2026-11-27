package dailygrind.office;

import java.util.Objects;

/** Files supplier invoices by scanning them. It only ever scans. */
public class InvoiceArchive {
    private final Machine machine;

    public InvoiceArchive(Machine machine) {
        this.machine = Objects.requireNonNull(machine, "machine");
    }

    public String archive(String invoice) {
        return machine.scan(invoice);
    }
}

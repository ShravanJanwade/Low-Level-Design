package dailygrind.office;

import java.util.Objects;

/** Files supplier invoices by scanning them. It depends on the one role it uses. */
public class InvoiceArchive {
    private final Scanner scanner;

    public InvoiceArchive(Scanner scanner) {
        this.scanner = Objects.requireNonNull(scanner, "scanner");
    }

    public String archive(String invoice) {
        return scanner.scan(invoice);
    }
}

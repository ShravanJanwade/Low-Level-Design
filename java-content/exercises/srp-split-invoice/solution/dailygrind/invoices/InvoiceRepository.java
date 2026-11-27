package dailygrind.invoices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Keeps invoices so they can be found by number. Its one reason to change: how invoices are stored. */
public class InvoiceRepository {
    private final Map<String, Invoice> invoices = new HashMap<>();

    public void save(Invoice invoice) {
        Objects.requireNonNull(invoice, "invoice");
        invoices.put(invoice.number(), invoice);
    }

    public Optional<Invoice> findByNumber(String number) {
        return Optional.ofNullable(invoices.get(number));
    }

    public int count() {
        return invoices.size();
    }
}

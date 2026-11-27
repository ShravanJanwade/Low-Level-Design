package dailygrind.invoices;

import java.util.Optional;

/** Keeps invoices so they can be found by number. Its one reason to change: how invoices are stored. */
public class InvoiceRepository {
    public void save(Invoice invoice) {
        throw new UnsupportedOperationException("Move saving here from Invoice.saveTo");
    }

    public Optional<Invoice> findByNumber(String number) {
        throw new UnsupportedOperationException("Look up a saved invoice by its number");
    }

    public int count() {
        throw new UnsupportedOperationException("Return how many invoices are saved");
    }
}

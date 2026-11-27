package dailygrind.invoices;

import java.util.List;
import java.util.Objects;

/** A catering invoice: who it is for and what was delivered. Nothing else. */
public record Invoice(String number, String customer, List<InvoiceLine> lines) {
    public Invoice {
        Objects.requireNonNull(number, "number");
        Objects.requireNonNull(customer, "customer");
        lines = List.copyOf(lines);
    }
}

package dailygrind.invoices;

import java.util.List;

/** A catering order for the library: price it, print it, save it, each by its own class. */
public class Main {
    public static void main(String[] args) {
        Invoice invoice =
                new Invoice(
                        "INV-1001",
                        "Riverside Library",
                        List.of(new InvoiceLine("coffee urn", 3200, 2), new InvoiceLine("pastry tray", 2400, 1)));
        InvoiceCalculator calculator = new InvoiceCalculator();
        InvoiceFormatter formatter = new InvoiceFormatter(calculator);
        InvoiceRepository repository = new InvoiceRepository();

        System.out.print(formatter.format(invoice));
        repository.save(invoice);
        System.out.println("saved invoices: " + repository.count());
    }
}

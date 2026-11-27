package dailygrind.invoices;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** A catering order for the library: price it, print it, save it. */
public class Main {
    public static void main(String[] args) {
        Invoice invoice =
                new Invoice(
                        "INV-1001",
                        "Riverside Library",
                        List.of(new InvoiceLine("coffee urn", 3200, 2), new InvoiceLine("pastry tray", 2400, 1)));
        Map<String, Invoice> store = new HashMap<>();

        System.out.print(invoice.format());
        invoice.saveTo(store);
        System.out.println("saved invoices: " + store.size());
    }
}

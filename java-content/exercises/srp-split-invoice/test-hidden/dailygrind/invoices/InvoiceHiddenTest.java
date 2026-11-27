package dailygrind.invoices;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Invoice, split three ways, hidden cases")
class InvoiceHiddenTest {
    private final InvoiceCalculator calculator = new InvoiceCalculator();

    private static Invoice invoice(String number, InvoiceLine... lines) {
        return new Invoice(number, "Harbor Dental", List.of(lines));
    }

    @Test
    @DisplayName("tax is rounded to the nearest cent, up from 15.6")
    void roundsUp() {
        assertEquals(16, calculator.taxCents(invoice("INV-1", new InvoiceLine("cookie box", 195, 1))));
    }

    @Test
    @DisplayName("tax is rounded to the nearest cent, down from 80.48")
    void roundsDown() {
        assertEquals(80, calculator.taxCents(invoice("INV-2", new InvoiceLine("sandwich tray", 1006, 1))));
    }

    @Test
    @DisplayName("an invoice with no lines costs nothing")
    void emptyInvoice() {
        Invoice empty = invoice("INV-3");
        assertEquals(0, calculator.subtotalCents(empty));
        assertEquals(0, calculator.taxCents(empty));
        assertEquals(0, calculator.totalCents(empty));
    }

    @Test
    @DisplayName("the formatted total matches the calculator's total")
    void formatterUsesCalculator() {
        Invoice order = invoice("INV-4", new InvoiceLine("cookie box", 195, 3));
        String text = new InvoiceFormatter(calculator).format(order);
        assertTrue(text.startsWith("Invoice INV-4 for Harbor Dental\n"), text);
        assertTrue(text.endsWith("total                  $6.32\n"), text);
    }

    @Test
    @DisplayName("saving the same number again replaces the old invoice")
    void saveReplaces() {
        InvoiceRepository repository = new InvoiceRepository();
        repository.save(invoice("INV-5", new InvoiceLine("cookie box", 195, 1)));
        Invoice corrected = invoice("INV-5", new InvoiceLine("cookie box", 195, 2));
        repository.save(corrected);
        assertEquals(1, repository.count());
        assertEquals(corrected, repository.findByNumber("INV-5").orElseThrow());
    }

    @Test
    @DisplayName("two repositories keep their own invoices")
    void repositoriesAreSeparate() {
        InvoiceRepository first = new InvoiceRepository();
        InvoiceRepository second = new InvoiceRepository();
        first.save(invoice("INV-6", new InvoiceLine("cookie box", 195, 1)));
        assertEquals(0, second.count());
        assertTrue(second.findByNumber("INV-6").isEmpty());
    }
}

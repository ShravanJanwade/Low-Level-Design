package dailygrind.invoices;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Invoice, split three ways")
class InvoiceTest {
    private static final Invoice LIBRARY =
            new Invoice(
                    "INV-1001",
                    "Riverside Library",
                    List.of(new InvoiceLine("coffee urn", 3200, 2), new InvoiceLine("pastry tray", 2400, 1)));

    private final InvoiceCalculator calculator = new InvoiceCalculator();

    @Test
    @DisplayName("InvoiceCalculator adds up every line")
    void addsUpLines() {
        assertEquals(8800, calculator.subtotalCents(LIBRARY));
    }

    @Test
    @DisplayName("InvoiceCalculator adds 8% tax to make the total")
    void addsTax() {
        assertEquals(704, calculator.taxCents(LIBRARY));
        assertEquals(9504, calculator.totalCents(LIBRARY));
    }

    @Test
    @DisplayName("InvoiceFormatter lays out the lines, the tax and the total")
    void formats() {
        String expected =
                "Invoice INV-1001 for Riverside Library\n"
                        + "2 x coffee urn        $64.00\n"
                        + "1 x pastry tray       $24.00\n"
                        + "subtotal              $88.00\n"
                        + "tax                    $7.04\n"
                        + "total                 $95.04\n";
        assertEquals(expected, new InvoiceFormatter(calculator).format(LIBRARY));
    }

    @Test
    @DisplayName("InvoiceRepository finds a saved invoice by its number")
    void findsSavedInvoice() {
        InvoiceRepository repository = new InvoiceRepository();
        repository.save(LIBRARY);
        assertEquals(LIBRARY, repository.findByNumber("INV-1001").orElseThrow());
        assertEquals(1, repository.count());
    }

    @Test
    @DisplayName("InvoiceRepository finds nothing for a number it never saved")
    void findsNothingForUnknownNumber() {
        assertTrue(new InvoiceRepository().findByNumber("INV-9999").isEmpty());
    }
}

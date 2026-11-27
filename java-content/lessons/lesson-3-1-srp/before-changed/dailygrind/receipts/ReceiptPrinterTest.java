package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ReceiptPrinter")
class ReceiptPrinterTest {
    @Test
    @DisplayName("adds 8% tax, rounded to the nearest cent, to the printed total")
    void addsTax() {
        String receipt = new ReceiptPrinter().print(7, List.of(new OrderLine("cookie", 195, 1)));
        assertTrue(receipt.endsWith("total            $2.11\n"), receipt);
    }

    @Test
    @DisplayName("files a copy of every receipt it prints")
    void filesEveryReceipt() {
        ReceiptPrinter printer = new ReceiptPrinter();
        printer.print(7, List.of(new OrderLine("cookie", 195, 1)));
        printer.print(8, List.of(new OrderLine("latte", 450, 1)));
        assertEquals(2, printer.receiptsFiled());
    }
}

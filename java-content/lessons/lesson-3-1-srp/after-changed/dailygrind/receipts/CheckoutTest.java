package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Checkout and kiosk")
class CheckoutTest {
    private static final List<OrderLine> ORDER =
            List.of(new OrderLine("latte", 450, 2), new OrderLine("croissant", 325, 1));

    private final BillCalculator calculator = new BillCalculator();
    private final ReceiptArchive archive = new ReceiptArchive();
    private final Till till = new Till(calculator, new ReceiptFormatter(), archive);

    @Test
    @DisplayName("the till prints the receipt and files one copy")
    void tillPrintsAndFiles() {
        String receipt = till.checkout(41, ORDER);
        assertTrue(receipt.endsWith("total           $13.23\n"), receipt);
        assertEquals(1, archive.size());
    }

    @Test
    @DisplayName("the kiosk shows the same total without filing anything")
    void kioskFilesNothing() {
        assertEquals(1323, new Kiosk(calculator).totalCents(ORDER));
        assertEquals(0, archive.size());
    }
}

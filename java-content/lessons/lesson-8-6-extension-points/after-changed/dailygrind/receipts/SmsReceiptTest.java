package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("SmsReceipt")
class SmsReceiptTest {
    @Test
    @DisplayName("fits the whole sale on one line")
    void oneLine() {
        SmsReceipt receipt = new SmsReceipt();
        receipt.addLine("latte", 450);
        receipt.addLine("muffin", 300);

        assertEquals("Daily Grind: 2 items, 750 cents. Thank you.", receipt.finish());
    }
}

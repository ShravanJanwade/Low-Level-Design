package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ReceiptFactory")
class ReceiptFactoryTest {
    @Test
    @DisplayName("makes a paper receipt for \"paper\"")
    void paper() {
        assertInstanceOf(PaperReceipt.class, ReceiptFactory.create("paper"));
    }

    @Test
    @DisplayName("makes an email receipt for \"email\"")
    void email() {
        assertInstanceOf(EmailReceipt.class, ReceiptFactory.create("email"));
    }

    @Test
    @DisplayName("makes a text-message receipt for \"sms\"")
    void sms() {
        assertInstanceOf(SmsReceipt.class, ReceiptFactory.create("sms"));
    }

    @Test
    @DisplayName("rejects a format it does not know")
    void unknown() {
        assertThrows(IllegalArgumentException.class, () -> ReceiptFactory.create("fax"));
    }
}

package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class CheckoutTest {
    private final Checkout checkout = new Checkout();

    @Test
    @DisplayName("prints a receipt at the counter, with 8% tax added")
    void counterPrintsReceipt() {
        assertEquals("Printed receipt: 486 cents", checkout.finish(450, "COUNTER", null));
    }

    @Test
    @DisplayName("emails the receipt for an app order")
    void appEmailsReceipt() {
        assertEquals("Emailed ana@example.com: 486 cents", checkout.finish(450, "APP", "ana@example.com"));
    }

    @Test
    @DisplayName("shows a QR code at the kiosk")
    void kioskShowsQrCode() {
        assertEquals("QR code on screen: 486 cents", checkout.finish(450, "KIOSK", null));
    }

    @Test
    @DisplayName("rejects a channel it does not know")
    void rejectsUnknownChannel() {
        assertThrows(IllegalArgumentException.class, () -> checkout.finish(450, "FAX", null));
    }
}

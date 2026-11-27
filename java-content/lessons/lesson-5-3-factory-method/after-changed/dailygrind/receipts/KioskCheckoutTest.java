package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class KioskCheckoutTest {
    @Test
    @DisplayName("shows a QR code at the kiosk, with 8% tax added")
    void kioskShowsQrCode() {
        assertEquals("QR code on screen: 486 cents", new KioskCheckout().finish(450));
    }
}

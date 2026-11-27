package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Refunds")
class RefundDeskTest {
    @Test
    @DisplayName("a refund goes back through PayFast")
    void refund() {
        assertEquals("REFUNDED 450 (PF-1)", new RefundDesk().refund("PF-1", 450));
    }

    @Test
    @DisplayName("PayFast rejects a reference it did not issue")
    void foreignReference() {
        assertThrows(IllegalArgumentException.class, () -> new RefundDesk().refund("T-1001", 450));
    }
}

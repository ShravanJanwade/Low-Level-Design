package dailygrind.receipts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class CheckoutTest {
    @Test
    @DisplayName("prints a receipt at the counter, with 8% tax added")
    void counterPrintsReceipt() {
        assertEquals("Printed receipt: 486 cents", new CounterCheckout().finish(450));
    }

    @Test
    @DisplayName("emails the receipt for an app order")
    void appEmailsReceipt() {
        assertEquals("Emailed ana@example.com: 486 cents", new AppCheckout("ana@example.com").finish(450));
    }

    @Test
    @DisplayName("rejects a negative subtotal before making any receipt")
    void rejectsNegativeSubtotal() {
        assertThrows(IllegalArgumentException.class, () -> new CounterCheckout().finish(-1));
    }
}

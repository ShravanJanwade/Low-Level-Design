package dailygrind.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Checkout")
class CheckoutTest {
    @Test
    @DisplayName("uses the strategy it was given")
    void usesItsStrategy() {
        assertEquals(250, new Checkout(subtotal -> subtotal / 2).totalCents(500));
    }

    @Test
    @DisplayName("rejects a negative subtotal")
    void rejectsNegativeSubtotal() {
        Checkout checkout = new Checkout(subtotal -> subtotal);
        assertThrows(IllegalArgumentException.class, () -> checkout.totalCents(-1));
    }
}

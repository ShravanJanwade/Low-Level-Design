package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Latte orders")
class OrderTest {
    @Test
    @DisplayName("an order totals its cups")
    void totalsItsCups() {
        assertEquals(900, new Kiosk().orderLattes("Ana", 2).totalCents());
    }

    @Test
    @DisplayName("paying returns the change")
    void payingReturnsChange() {
        assertEquals(100, new MobileApp().orderLattes("Ben", 2).pay(1_000));
    }

    @Test
    @DisplayName("the kiosk refuses an order with no cups")
    void kioskRefusesNoCups() {
        assertThrows(IllegalArgumentException.class, () -> new Kiosk().orderLattes("Ana", 0));
    }
}

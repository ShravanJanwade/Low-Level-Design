package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("At most 20 cups per order")
class CupLimitTest {
    @Test
    @DisplayName("every channel refuses 21 cups")
    void everyChannelRefusesTwentyOne() {
        assertThrows(IllegalArgumentException.class, () -> new Kiosk().orderLattes("Ana", 21));
        assertThrows(IllegalArgumentException.class, () -> new MobileApp().orderLattes("Ana", 21));
        assertThrows(IllegalArgumentException.class, () -> new PhoneDesk().orderLattes("Ana", 21));
    }

    @Test
    @DisplayName("20 cups is still fine")
    void twentyIsFine() {
        assertEquals(9_000, new PhoneDesk().orderLattes("Ana", 20).totalCents());
    }
}

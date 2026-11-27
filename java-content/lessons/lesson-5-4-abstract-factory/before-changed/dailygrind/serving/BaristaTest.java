package dailygrind.serving;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class BaristaTest {
    @Test
    @DisplayName("serves a dine-in drink in a mug on a saucer")
    void dineIn() {
        assertEquals("Latte in a ceramic mug, on a saucer", new Barista("DINE_IN").serve("Latte"));
    }

    @Test
    @DisplayName("serves a takeaway drink in a paper cup with a sip lid")
    void takeaway() {
        assertEquals("Mocha in a paper cup, with a sip lid", new Barista("TAKEAWAY").serve("Mocha"));
    }

    @Test
    @DisplayName("serves a delivery drink in a sealed cup with a tamper-proof seal")
    void delivery() {
        assertEquals("Latte in a sealed delivery cup, with a tamper-proof seal", new Barista("DELIVERY").serve("Latte"));
    }

    @Test
    @DisplayName("rejects a station it does not know")
    void unknownStation() {
        assertThrows(IllegalArgumentException.class, () -> new Barista("DRIVE_THRU").serve("Latte"));
    }
}

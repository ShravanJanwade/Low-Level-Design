package dailygrind.serving;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class BaristaTest {
    @Test
    @DisplayName("serves a dine-in drink in a mug on a saucer")
    void dineIn() {
        assertEquals("Latte in a ceramic mug, on a saucer", new Barista(new DineInKit()).serve("Latte"));
    }

    @Test
    @DisplayName("serves a takeaway drink in a paper cup with a sip lid")
    void takeaway() {
        assertEquals("Mocha in a paper cup, with a sip lid", new Barista(new TakeawayKit()).serve("Mocha"));
    }

    @Test
    @DisplayName("needs a kit before it can serve anything")
    void needsKit() {
        assertThrows(NullPointerException.class, () -> new Barista(null));
    }
}

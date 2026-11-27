package dailygrind.bakery;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Window display")
class WindowDisplayTest {
    @Test
    @DisplayName("the last croissant stays in the case for the window display")
    void lastCroissantStays() {
        CroissantStock stock = new CroissantStock(2);
        Till till = new Till(stock);

        assertTrue(till.sellCroissant());
        assertFalse(till.sellCroissant());

        assertEquals(1, stock.left());
    }
}

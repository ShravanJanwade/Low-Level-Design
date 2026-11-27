package dailygrind.numbers;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class TwoShopsTest {
    @Test
    @DisplayName("each shop numbers its own orders from 1")
    void eachShopCountsFromOne() {
        Shop mainStreet = new Shop();
        Shop harborStreet = new Shop();
        assertEquals("Register: order #1, latte", mainStreet.register().takeOrder("latte"));
        assertEquals("Register: order #1, mocha", harborStreet.register().takeOrder("mocha"));
    }
}

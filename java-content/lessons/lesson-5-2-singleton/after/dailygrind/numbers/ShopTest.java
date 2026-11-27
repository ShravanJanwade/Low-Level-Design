package dailygrind.numbers;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ShopTest {
    @Test
    @DisplayName("the register and the kiosk share one sequence of numbers")
    void tillsShareOneSequence() {
        Shop shop = new Shop();
        assertEquals("Register: order #1, latte", shop.register().takeOrder("latte"));
        assertEquals("Kiosk: order #2, mocha", shop.kiosk().takeOrder("mocha"));
    }
}

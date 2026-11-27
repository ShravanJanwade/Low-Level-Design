package dailygrind.numbers;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ShopTest {
    @Test
    @DisplayName("the register and the kiosk share one sequence of numbers")
    void tillsShareOneSequence() {
        Shop shop = new Shop();
        int first = numberIn(shop.register().takeOrder("latte"));
        int second = numberIn(shop.kiosk().takeOrder("mocha"));
        // The count is global and never resets, so this test cannot know where it starts.
        assertEquals(first + 1, second);
    }

    private static int numberIn(String ticket) {
        return Integer.parseInt(ticket.replaceAll(".*#(\\d+),.*", "$1"));
    }
}

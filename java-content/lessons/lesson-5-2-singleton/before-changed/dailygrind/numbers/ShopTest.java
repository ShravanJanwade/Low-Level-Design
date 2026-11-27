package dailygrind.numbers;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ShopTest {
    @Test
    @DisplayName("the register and the kiosk share one sequence of numbers")
    void tillsShareOneSequence() {
        Shop shop = new Shop("Main Street");
        int first = numberIn(shop.register().takeOrder("latte"));
        int second = numberIn(shop.kiosk().takeOrder("mocha"));
        // The counters are global and never reset, so this test cannot know where it starts.
        assertEquals(first + 1, second);
    }

    @Test
    @DisplayName("each shop numbers its own orders from 1")
    void eachShopCountsFromOne() {
        // Every test must invent shop names no other test uses, or the counts collide.
        Shop harbor = new Shop("Harbor Street");
        Shop mill = new Shop("Mill Lane");
        assertEquals(1, numberIn(harbor.register().takeOrder("latte")));
        assertEquals(1, numberIn(mill.register().takeOrder("mocha")));
    }

    private static int numberIn(String ticket) {
        return Integer.parseInt(ticket.replaceAll(".*#(\\d+),.*", "$1"));
    }
}

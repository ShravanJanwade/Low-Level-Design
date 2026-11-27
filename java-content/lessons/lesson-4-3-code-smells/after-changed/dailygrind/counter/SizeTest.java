package dailygrind.counter;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drink sizes")
class SizeTest {
    @Test
    @DisplayName("a large latte costs 450 cents and goes in a 16 oz cup")
    void largeLatte() {
        Customer ben = new Customer("Ben", false, 0);
        assertEquals("Ben: large latte, 450 cents, pickup", new Counter().pickUp(ben, "latte", Size.LARGE));
        assertEquals("16 oz cup", new Barista().cupFor(Size.LARGE));
    }

    @Test
    @DisplayName("an extra-large latte costs 500 cents and goes in a 20 oz cup")
    void extraLargeLatte() {
        Customer ben = new Customer("Ben", false, 0);
        assertEquals("Ben: extra large latte, 500 cents, pickup", new Counter().pickUp(ben, "latte", Size.EXTRA_LARGE));
        assertEquals("20 oz cup", new Barista().cupFor(Size.EXTRA_LARGE));
    }

    @Test
    @DisplayName("the menu board lists every size with its price")
    void menuBoardListsEverySize() {
        assertEquals("small 350 | medium 400 | large 450 | extra large 500", new MenuBoard().sizes());
    }
}

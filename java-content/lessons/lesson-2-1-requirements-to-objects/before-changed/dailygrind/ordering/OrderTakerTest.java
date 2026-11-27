package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderTaker")
class OrderTakerTest {
    @Test
    @DisplayName("a medium costs 50 cents more")
    void medium() {
        OrderTaker taker = new OrderTaker();
        taker.add("latte", "MEDIUM", 380);
        assertEquals(430, taker.totalCents());
    }

    @Test
    @DisplayName("the kitchen grabs a 12 oz cup for a medium")
    void mediumCup() {
        assertEquals("12 oz cup", new KitchenTicket().cupFor("MEDIUM"));
    }

    @Test
    @DisplayName("a large costs 100 cents more and gets a 16 oz cup")
    void large() {
        OrderTaker taker = new OrderTaker();
        taker.add("latte", "LARGE", 380);
        assertEquals(480, taker.totalCents());
        assertEquals("16 oz cup", new KitchenTicket().cupFor("LARGE"));
    }

    @Test
    @DisplayName("an unknown size is rejected")
    void unknownSize() {
        assertThrows(IllegalArgumentException.class, () -> new OrderTaker().add("latte", "HUGE", 380));
    }
}

package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order")
class OrderTest {
    private static final MenuItem LATTE = new MenuItem("latte", 380);

    @Test
    @DisplayName("a medium costs 50 cents more")
    void medium() {
        Order order = new Order("Ana");
        order.add(LATTE, Size.MEDIUM);
        assertEquals(430, order.totalCents());
    }

    @Test
    @DisplayName("the kitchen grabs a 12 oz cup for a medium")
    void mediumCup() {
        assertEquals("12 oz cup", new KitchenTicket().cupFor(new OrderLine(LATTE, Size.MEDIUM)));
    }

    @Test
    @DisplayName("a large costs 100 cents more and gets a 16 oz cup")
    void large() {
        Order order = new Order("Ana");
        order.add(LATTE, Size.LARGE);
        assertEquals(480, order.totalCents());
        assertEquals("16 oz cup", new KitchenTicket().cupFor(order.lines().get(0)));
    }
}

package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order events, hidden cases")
class OrderEventsHiddenTest {
    private final Cafe cafe = Cafe.open();
    private final List<OrderPlaced> heard = new ArrayList<>();

    @Test
    @DisplayName("order numbers count up from A1")
    void numbersCountUp() {
        List<String> numbers =
                List.of(
                        cafe.orders().placeOrder("Maya", "latte"),
                        cafe.orders().placeOrder("Sam", "mocha"),
                        cafe.orders().placeOrder("Ada", "tea"));

        assertEquals(List.of("A1", "A2", "A3"), numbers);
    }

    @Test
    @DisplayName("two orders from one customer give two stamps and two tickets, in order")
    void twoOrders() {
        cafe.orders().placeOrder("Maya", "latte");
        cafe.orders().placeOrder("Maya", "flat white");

        assertEquals(2, cafe.loyalty().stamps("Maya"));
        assertEquals(List.of("A1 latte", "A2 flat white"), cafe.kitchen().tickets());
    }

    @Test
    @DisplayName("a listener that subscribes later hears the orders placed after it joined")
    void lateListener() {
        cafe.orders().placeOrder("Maya", "latte");
        cafe.events().subscribe(OrderPlaced.class, heard::add);

        cafe.orders().placeOrder("Sam", "mocha");

        assertEquals(List.of(new OrderPlaced("A2", "Sam", "mocha")), heard);
    }

    @Test
    @DisplayName("a blank drink is rejected, and nothing is published or queued")
    void blankDrink() {
        cafe.events().subscribe(OrderPlaced.class, heard::add);

        assertThrows(IllegalArgumentException.class, () -> cafe.orders().placeOrder("Maya", " "));
        assertEquals(List.of(), heard);
        assertEquals(List.of(), cafe.kitchen().tickets());
    }
}

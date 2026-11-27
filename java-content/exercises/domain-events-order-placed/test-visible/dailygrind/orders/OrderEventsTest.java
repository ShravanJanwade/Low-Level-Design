package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order events")
class OrderEventsTest {
    private final Cafe cafe = Cafe.open();
    private final List<OrderPlaced> heard = new ArrayList<>();

    @Test
    @DisplayName("placing an order publishes one OrderPlaced with its number, customer and drink")
    void publishesOrderPlaced() {
        cafe.events().subscribe(OrderPlaced.class, heard::add);

        String number = cafe.orders().placeOrder("Maya", "latte");

        assertEquals(List.of(new OrderPlaced(number, "Maya", "latte")), heard);
    }

    @Test
    @DisplayName("placing an order still puts a ticket in the kitchen queue")
    void kitchenTicket() {
        cafe.orders().placeOrder("Maya", "latte");

        assertEquals(List.of("A1 latte"), cafe.kitchen().tickets());
    }

    @Test
    @DisplayName("placing an order still gives the customer a loyalty stamp")
    void loyaltyStamp() {
        cafe.orders().placeOrder("Maya", "latte");

        assertEquals(1, cafe.loyalty().stamps("Maya"));
    }

    @Test
    @DisplayName("the kitchen queue reacts to an OrderPlaced event on the café's bus")
    void kitchenListens() {
        cafe.events().publish(new OrderPlaced("B7", "Sam", "mocha"));

        assertEquals(List.of("B7 mocha"), cafe.kitchen().tickets(), "Subscribe the kitchen in Cafe");
    }

    @Test
    @DisplayName("the loyalty stamps react to an OrderPlaced event on the café's bus")
    void loyaltyListens() {
        cafe.events().publish(new OrderPlaced("B7", "Sam", "mocha"));

        assertEquals(1, cafe.loyalty().stamps("Sam"), "Subscribe the loyalty stamps in Cafe");
    }
}

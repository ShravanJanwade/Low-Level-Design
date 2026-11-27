package dailygrind.fulfillment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Fulfilling orders")
class FulfillmentTest {
    @Test
    @DisplayName("table service adds a 10% service charge")
    void tableServiceCharge() {
        Order order = new Order(2, 1000, Fulfillments.fromCode("TABLE"));
        assertEquals(1100, new Checkout().totalCents(order));
    }

    @Test
    @DisplayName("delivery takes 25 minutes")
    void deliveryWait() {
        Order order = new Order(3, 1200, Fulfillments.fromCode("DELIVERY"));
        assertEquals(25, new WaitBoard().minutes(order));
    }

    @Test
    @DisplayName("a pickup ticket says counter pickup")
    void pickupTicket() {
        Order order = new Order(1, 450, Fulfillments.fromCode("PICKUP"));
        assertEquals("#1 Counter pickup", new TicketPrinter().header(order));
    }

    @Test
    @DisplayName("an unknown code is rejected before any order exists")
    void unknownCode() {
        assertThrows(IllegalArgumentException.class, () -> Fulfillments.fromCode("DRONE"));
    }
}

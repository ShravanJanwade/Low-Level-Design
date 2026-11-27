package dailygrind.fulfillment;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Fulfilling orders")
class FulfillmentTest {
    @Test
    @DisplayName("table service adds a 10% service charge")
    void tableServiceCharge() {
        Order order = new Order(2, 1000, "TABLE");
        assertEquals(1100, new Checkout().totalCents(order));
    }

    @Test
    @DisplayName("delivery takes 25 minutes")
    void deliveryWait() {
        Order order = new Order(3, 1200, "DELIVERY");
        assertEquals(25, new WaitBoard().minutes(order));
    }

    @Test
    @DisplayName("a pickup ticket says counter pickup")
    void pickupTicket() {
        Order order = new Order(1, 450, "PICKUP");
        assertEquals("#1 Counter pickup", new TicketPrinter().header(order));
    }

    @Test
    @DisplayName("curbside adds a one-dollar fee")
    void curbsideFee() {
        Order order = new Order(4, 450, "CURBSIDE");
        assertEquals(550, new Checkout().totalCents(order));
    }

    @Test
    @DisplayName("curbside takes 10 minutes")
    void curbsideWait() {
        Order order = new Order(4, 450, "CURBSIDE");
        assertEquals(10, new WaitBoard().minutes(order));
    }

    @Test
    @DisplayName("a curbside ticket says curbside")
    void curbsideTicket() {
        Order order = new Order(4, 450, "CURBSIDE");
        assertEquals("#4 Curbside", new TicketPrinter().header(order));
    }
}

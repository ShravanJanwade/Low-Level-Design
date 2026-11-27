package dailygrind.rail;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Ticket rail screens")
class RailTest {
    @Test
    @DisplayName("the kitchen screen lists tickets oldest first, across the end of the ring")
    void kitchenScreenWrapsAround() {
        assertEquals(List.of("#12 mocha", "#13 americano", "#14 flat white", "#15 tea"), new KitchenScreen().lines(wrappedRail()));
    }

    @Test
    @DisplayName("the pickup board shows ticket numbers in calling order")
    void pickupBoardInCallingOrder() {
        assertEquals("Next up: 12, 13, 14, 15", new PickupBoard().line(wrappedRail()));
    }

    @Test
    @DisplayName("a full rail refuses another ticket")
    void fullRailRefuses() {
        TicketRail rail = wrappedRail();
        assertThrows(IllegalStateException.class, () -> rail.add(new Ticket(16, "chai")));
    }

    /** Four tickets on a four-slot rail, the newest wrapped into slot 0. */
    private static TicketRail wrappedRail() {
        TicketRail rail = new TicketRail(4);
        rail.add(new Ticket(11, "latte"));
        rail.add(new Ticket(12, "mocha"));
        rail.add(new Ticket(13, "americano"));
        rail.takeNext();
        rail.add(new Ticket(14, "flat white"));
        rail.add(new Ticket(15, "tea"));
        return rail;
    }
}

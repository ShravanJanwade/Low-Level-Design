package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Receipt and order screen")
class LoyaltyTest {
    private final Customer member = new Customer("Ben", new StampCard(3));
    private final Customer walkIn = new Customer("Guest", null);

    @Test
    @DisplayName("the receipt shows a member's stamps")
    void receiptForMember() {
        assertEquals("Thanks, Ben. Stamps: 3 of 9", new Receipt().footer(member));
    }

    @Test
    @DisplayName("the receipt invites a walk-in to ask about the card")
    void receiptForWalkIn() {
        assertEquals("Thanks, Guest. Ask about our loyalty card", new Receipt().footer(walkIn));
    }

    @Test
    @DisplayName("the order screen invites a walk-in to ask about the card")
    void screenForWalkIn() {
        assertEquals("Guest: your drink is on its way. Ask about our loyalty card", new OrderScreen().banner(walkIn));
    }
}

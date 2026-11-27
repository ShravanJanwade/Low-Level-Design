package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Till")
class TillTest {
    private final Takings takings = new Takings();
    private final GiftCard card = new GiftCard(500);
    private final Till till = new Till(takings);

    @Test
    @DisplayName("a payment the card covers goes through and counts toward the takings")
    void paid() {
        assertTrue(till.charge(card, 450));
        assertEquals(50, card.balanceCents());
        assertEquals(450, takings.totalCents());
    }

    @Test
    @DisplayName("a payment bigger than the balance is declined and changes nothing")
    void declined() {
        till.charge(card, 450);

        assertFalse(till.charge(card, 450));
        assertEquals(50, card.balanceCents());
        assertEquals(450, takings.totalCents());
    }
}

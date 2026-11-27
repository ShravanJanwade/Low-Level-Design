package dailygrind.cards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Gift card transfers")
class CardTest {
    @Test
    @DisplayName("a transfer moves credit from one card to the other")
    void transferMovesCredit() {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);

        new CardTransfers().transfer(ana, ben, 500);

        assertEquals(1_500, ana.balanceCents());
        assertEquals(2_500, ben.balanceCents());
    }

    @Test
    @DisplayName("a transfer larger than the balance is refused and changes nothing")
    void transferTooLarge() {
        GiftCard ana = new GiftCard(1, "Ana", 300);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);

        assertThrows(IllegalStateException.class, () -> new CardTransfers().transfer(ana, ben, 500));
        assertEquals(300, ana.balanceCents());
        assertEquals(2_000, ben.balanceCents());
    }

    @Test
    @DisplayName("a merge moves the whole balance onto the other card")
    void mergeMovesEverything() {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 700);

        new CardMerger().merge(ben, ana);

        assertEquals(2_700, ana.balanceCents());
        assertEquals(0, ben.balanceCents());
    }
}

package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Gift cards")
class GiftCardTest {
    @Test
    @DisplayName("paying takes the price off the card")
    void payingSubtracts() {
        GiftCard card = new GiftCard("GC-7", 2_000);
        new Till().pay(card, 450);
        assertEquals(1_550, card.balanceCents());
    }

    @Test
    @DisplayName("a payment the card can't cover is refused")
    void paymentRefused() {
        GiftCard card = new GiftCard("GC-7", 300);
        assertThrows(IllegalArgumentException.class, () -> new Till().pay(card, 450));
    }

    @Test
    @DisplayName("a top-up adds to the card")
    void topUpAdds() {
        GiftCard card = new GiftCard("GC-7", 300);
        new TopUpKiosk().topUp(card, 1_000);
        assertEquals(1_300, card.balanceCents());
    }

    @Test
    @DisplayName("a refund puts the price back")
    void refundAdds() {
        GiftCard card = new GiftCard("GC-7", 300);
        new RefundDesk().refund(card, 450);
        assertEquals(750, card.balanceCents());
    }

    @Test
    @DisplayName("a top-up cannot push a card past 500 dollars")
    void topUpCapped() {
        GiftCard card = new GiftCard("GC-7", 49_500);
        assertThrows(IllegalArgumentException.class, () -> new TopUpKiosk().topUp(card, 1_000));
    }

    @Test
    @DisplayName("a refund cannot push a card past 500 dollars")
    void refundCapped() {
        GiftCard card = new GiftCard("GC-7", 49_900);
        assertThrows(IllegalArgumentException.class, () -> new RefundDesk().refund(card, 450));
    }
}

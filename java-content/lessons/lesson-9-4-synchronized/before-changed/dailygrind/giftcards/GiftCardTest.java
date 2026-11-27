package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Gift card")
class GiftCardTest {
    @Test
    @DisplayName("a top-up and a payment change the balance")
    void topUpThenPay() {
        GiftCard card = new GiftCard(1_000);

        new PhoneApp().topUp(card, 500);
        new Till().charge(card, 300);

        assertEquals(1_200, card.getBalanceCents());
    }

    @Test
    @DisplayName("a payment larger than the balance is refused")
    void tooBigIsRefused() {
        GiftCard card = new GiftCard(100);

        assertThrows(InsufficientBalanceException.class, () -> new Till().charge(card, 300));
    }

    @Test
    @DisplayName("the statement lists every change in order")
    void statementInOrder() {
        GiftCard card = new GiftCard(1_000);

        new PhoneApp().topUp(card, 500);
        new Till().charge(card, 300);

        assertEquals(List.of("top-up 500", "paid 300"), card.statement());
    }
}

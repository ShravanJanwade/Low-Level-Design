package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Gift card payments")
class PaymentTest {
    private final GiftCardPayment payment = new GiftCardPayment();

    @Test
    @DisplayName("paying takes the total off the card")
    void payingTakesTotalOff() {
        GiftCard card = new GiftCard("G-1", Money.ofCents(500));
        Order order = new Order("A-1", Money.ofCents(330));
        payment.pay(order, card);
        assertEquals(Money.ofCents(170), card.balance());
        assertTrue(order.isPaid());
    }

    @Test
    @DisplayName("an order cannot be paid twice")
    void cannotPayTwice() {
        GiftCard card = new GiftCard("G-1", Money.ofCents(1000));
        Order order = new Order("A-1", Money.ofCents(330));
        payment.pay(order, card);
        assertThrows(IllegalStateException.class, () -> payment.pay(order, card));
    }
}

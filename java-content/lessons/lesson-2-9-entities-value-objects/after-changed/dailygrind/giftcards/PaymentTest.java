package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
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
        GiftCard card = new GiftCard("G-1", Money.of(500, "USD"));
        Order order = new Order("A-1", Money.of(330, "USD"));
        payment.pay(order, card);
        assertEquals(Money.of(170, "USD"), card.balance());
        assertTrue(order.isPaid());
    }

    @Test
    @DisplayName("an order cannot be paid twice")
    void cannotPayTwice() {
        GiftCard card = new GiftCard("G-1", Money.of(1000, "USD"));
        Order order = new Order("A-1", Money.of(330, "USD"));
        payment.pay(order, card);
        assertThrows(IllegalStateException.class, () -> payment.pay(order, card));
    }

    @Test
    @DisplayName("a Canadian card cannot pay for a US order")
    void currenciesMustMatch() {
        GiftCard card = new GiftCard("G-1", Money.of(1000, "CAD"));
        Order order = new Order("A-1", Money.of(330, "USD"));
        assertThrows(IllegalArgumentException.class, () -> payment.pay(order, card));
        assertFalse(order.isPaid());
    }
}

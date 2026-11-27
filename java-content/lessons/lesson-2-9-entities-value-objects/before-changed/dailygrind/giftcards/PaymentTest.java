package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Gift card payments")
class PaymentTest {
    private final PaymentService payments = new PaymentService();

    private static GiftCard card(double balance) {
        GiftCard card = new GiftCard("G-1");
        card.setBalance(balance);
        return card;
    }

    private static Order order(double total) {
        Order order = new Order("A-1");
        order.setTotal(total);
        return order;
    }

    @Test
    @DisplayName("paying takes the total off the card")
    void payingTakesTotalOff() {
        GiftCard card = card(5.0);
        Order order = order(3.0);
        payments.payWithGiftCard(order, card);
        assertEquals(2.0, card.getBalance());
        assertTrue(order.isPaid());
    }

    @Test
    @DisplayName("an order cannot be paid twice")
    void cannotPayTwice() {
        GiftCard card = card(10.0);
        Order order = order(3.0);
        payments.payWithGiftCard(order, card);
        assertThrows(IllegalStateException.class, () -> payments.payWithGiftCard(order, card));
    }

    @Test
    @DisplayName("a Canadian card cannot pay for a US order")
    void currenciesMustMatch() {
        GiftCard card = card(10.0);
        card.setCurrency("CAD");
        Order order = order(3.0);
        assertThrows(IllegalArgumentException.class, () -> payments.payWithGiftCard(order, card));
        assertFalse(order.isPaid());
    }
}

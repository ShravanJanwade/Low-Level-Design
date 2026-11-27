package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CheckoutFacade, hidden cases")
class CheckoutFacadeHiddenTest {
    private final Inventory inventory = new Inventory();
    private final PaymentGateway payments = new PaymentGateway();
    private final Notifier notifier = new Notifier();

    @BeforeEach
    void stockTheCafe() {
        inventory.restock("latte", 2);
        payments.addCard("card-ana", 1_000);
        payments.addCard("card-ben", 100);
    }

    @Test
    @DisplayName("a declined card sends no message")
    void declinedCardSendsNothing() {
        CheckoutFacade checkout = checkout();
        assertThrows(PaymentDeclinedException.class, () -> checkout.placeOrder("ben", "latte", 450, "card-ben"));
        assertTrue(notifier.sent().isEmpty());
    }

    @Test
    @DisplayName("a sold-out item sends no message")
    void soldOutSendsNothing() {
        CheckoutFacade checkout = checkout();
        assertThrows(OutOfStockException.class, () -> checkout.placeOrder("ana", "mocha", 480, "card-ana"));
        assertTrue(notifier.sent().isEmpty());
    }

    @Test
    @DisplayName("each paid order gets its own payment id")
    void separatePaymentIds() {
        CheckoutFacade checkout = checkout();
        assertEquals("PAY-1", checkout.placeOrder("ana", "latte", 450, "card-ana").paymentId());
        assertEquals("PAY-2", checkout.placeOrder("ana", "latte", 450, "card-ana").paymentId());
    }

    @Test
    @DisplayName("the card is charged the item's price")
    void chargesThePrice() {
        checkout().placeOrder("ana", "latte", 450, "card-ana");
        assertEquals(550, payments.balanceCents("card-ana"));
    }

    @Test
    @DisplayName("the last item in stock can be sold only once")
    void lastItemSellsOnce() {
        inventory.reserve("latte");
        CheckoutFacade checkout = checkout();
        checkout.placeOrder("ana", "latte", 450, "card-ana");
        assertThrows(OutOfStockException.class, () -> checkout.placeOrder("ana", "latte", 450, "card-ana"));
    }

    @Test
    @DisplayName("the facade refuses to start without its parts")
    void rejectsMissingPart() {
        assertThrows(NullPointerException.class, () -> new CheckoutFacade(null, payments, notifier));
    }

    private CheckoutFacade checkout() {
        return new CheckoutFacade(inventory, payments, notifier);
    }
}

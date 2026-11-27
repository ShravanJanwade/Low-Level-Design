package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CheckoutFacade")
class CheckoutFacadeTest {
    private final Inventory inventory = new Inventory();
    private final PaymentGateway payments = new PaymentGateway();
    private final Notifier notifier = new Notifier();

    @BeforeEach
    void stockTheCafe() {
        inventory.restock("latte", 1);
        payments.addCard("card-ana", 1_000);
        payments.addCard("card-ben", 100);
    }

    @Test
    @DisplayName("a paid order returns a receipt with the payment id, item and price")
    void paidOrderReturnsReceipt() {
        Receipt receipt = checkout().placeOrder("ana", "latte", 450, "card-ana");
        assertEquals(new Receipt("PAY-1", "latte", 450), receipt);
    }

    @Test
    @DisplayName("a paid order takes the item out of stock")
    void paidOrderTakesStock() {
        checkout().placeOrder("ana", "latte", 450, "card-ana");
        assertEquals(0, inventory.count("latte"));
    }

    @Test
    @DisplayName("a paid order tells the customer their drink is being made")
    void paidOrderNotifiesCustomer() {
        checkout().placeOrder("ana", "latte", 450, "card-ana");
        assertEquals(List.of("ana: your latte is being made"), notifier.sent());
    }

    @Test
    @DisplayName("a sold-out item is refused before the card is charged")
    void soldOutItemIsRefused() {
        CheckoutFacade checkout = checkout();
        assertThrows(OutOfStockException.class, () -> checkout.placeOrder("ana", "mocha", 480, "card-ana"));
        assertEquals(1_000, payments.balanceCents("card-ana"));
    }

    @Test
    @DisplayName("a declined card puts the item back in stock")
    void declinedCardReleasesStock() {
        CheckoutFacade checkout = checkout();
        assertThrows(PaymentDeclinedException.class, () -> checkout.placeOrder("ben", "latte", 450, "card-ben"));
        assertEquals(1, inventory.count("latte"));
    }

    private CheckoutFacade checkout() {
        return new CheckoutFacade(inventory, payments, notifier);
    }
}

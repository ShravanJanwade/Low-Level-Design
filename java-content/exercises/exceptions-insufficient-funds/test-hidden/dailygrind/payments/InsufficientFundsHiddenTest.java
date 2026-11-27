package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Insufficient funds, hidden cases")
class InsufficientFundsHiddenTest {
    @Test
    @DisplayName("the checkout service lets the exception through")
    void serviceDoesNotSwallow() {
        CheckoutService service = new CheckoutService();
        PrepaidCard card = new PrepaidCard("P-02", 300);
        assertThrows(InsufficientFundsException.class, () -> service.checkout(card, "latte", 450));
    }

    @Test
    @DisplayName("a declined payment is not recorded as a sale")
    void declinedIsNotASale() {
        CheckoutService service = new CheckoutService();
        new Till(service).pay(new PrepaidCard("P-02", 300), "latte", 450);
        assertEquals(0, service.salesCount());
    }

    @Test
    @DisplayName("the message names the shortfall")
    void messageNamesShortfall() {
        PrepaidCard card = new PrepaidCard("P-02", 300);
        InsufficientFundsException e =
                assertThrows(InsufficientFundsException.class, () -> card.charge(450));
        assertTrue(e.getMessage().contains("150"), e.getMessage());
    }

    @Test
    @DisplayName("charging exactly the balance leaves zero")
    void exactBalance() {
        PrepaidCard card = new PrepaidCard("P-03", 450);
        card.charge(450);
        assertEquals(0, card.balanceCents());
    }

    @Test
    @DisplayName("charging zero or a negative amount is rejected")
    void rejectsNonPositiveAmounts() {
        PrepaidCard card = new PrepaidCard("P-01", 1_000);
        assertThrows(IllegalArgumentException.class, () -> card.charge(0));
        assertThrows(IllegalArgumentException.class, () -> card.charge(-5));
        assertEquals(1_000, card.balanceCents());
    }

    @Test
    @DisplayName("a card cannot open with a negative balance")
    void rejectsNegativeOpeningBalance() {
        assertThrows(IllegalArgumentException.class, () -> new PrepaidCard("P-09", -1));
    }

    @Test
    @DisplayName("a declined payment at the till leaves the balance unchanged")
    void tillLeavesBalance() {
        PrepaidCard card = new PrepaidCard("P-02", 300);
        new Till(new CheckoutService()).pay(card, "mocha", 475);
        assertEquals(300, card.balanceCents());
    }

    @Test
    @DisplayName("an empty card is short by the whole price")
    void emptyCard() {
        PrepaidCard card = new PrepaidCard("P-04", 0);
        InsufficientFundsException e =
                assertThrows(InsufficientFundsException.class, () -> card.charge(275));
        assertEquals(275, e.shortfallCents());
    }
}

package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Insufficient funds")
class InsufficientFundsTest {
    @Test
    @DisplayName("charging more than the balance throws InsufficientFundsException")
    void throwsWhenShort() {
        PrepaidCard card = new PrepaidCard("P-02", 300);
        assertThrows(InsufficientFundsException.class, () -> card.charge(450));
    }

    @Test
    @DisplayName("a failed charge leaves the balance unchanged")
    void balanceUnchanged() {
        PrepaidCard card = new PrepaidCard("P-02", 300);
        assertThrows(InsufficientFundsException.class, () -> card.charge(450));
        assertEquals(300, card.balanceCents());
    }

    @Test
    @DisplayName("the exception reports how many cents are missing")
    void reportsShortfall() {
        PrepaidCard card = new PrepaidCard("P-02", 300);
        InsufficientFundsException e =
                assertThrows(InsufficientFundsException.class, () -> card.charge(450));
        assertEquals(150, e.shortfallCents());
    }

    @Test
    @DisplayName("a charge within the balance succeeds")
    void chargeWithinBalance() {
        PrepaidCard card = new PrepaidCard("P-01", 1_000);
        card.charge(450);
        assertEquals(550, card.balanceCents());
    }

    @Test
    @DisplayName("the till tells the customer how much more is needed")
    void tillExplains() {
        Till till = new Till(new CheckoutService());
        String shown = till.pay(new PrepaidCard("P-02", 300), "latte", 450);
        assertEquals("Card declined: add 150 cents for your latte", shown);
    }

    @Test
    @DisplayName("the till confirms a successful payment")
    void tillConfirms() {
        Till till = new Till(new CheckoutService());
        assertEquals("Enjoy your latte", till.pay(new PrepaidCard("P-01", 1_000), "latte", 450));
    }
}

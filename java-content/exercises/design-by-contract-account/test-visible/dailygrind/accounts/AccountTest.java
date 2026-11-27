package dailygrind.accounts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Catering account")
class AccountTest {
    private final Account acme = new Account("Acme Studio", 20_000);

    @Test
    @DisplayName("a charge adds to what the company owes")
    void chargeAddsToOwed() {
        acme.charge(5_000);
        assertEquals(5_000, acme.owedCents());
        assertEquals(15_000, acme.availableCents());
    }

    @Test
    @DisplayName("a charge over the credit limit is refused and changes nothing")
    void chargeOverLimitRefused() {
        assertThrows(IllegalArgumentException.class, () -> acme.charge(25_000));
        assertEquals(0, acme.owedCents());
    }

    @Test
    @DisplayName("paying more than is owed is refused and changes nothing")
    void overpaymentRefused() {
        acme.charge(1_000);
        assertThrows(IllegalArgumentException.class, () -> acme.pay(2_000));
        assertEquals(1_000, acme.owedCents());
    }

    @Test
    @DisplayName("a closed account takes no charges")
    void closedAccountTakesNoCharges() {
        acme.close();
        assertThrows(IllegalStateException.class, () -> acme.charge(100));
    }

    @Test
    @DisplayName("an account that owes money cannot close")
    void cannotCloseWhileOwing() {
        acme.charge(100);
        assertThrows(IllegalStateException.class, acme::close);
        assertFalse(acme.isClosed());
    }

    @Test
    @DisplayName("an account needs a company")
    void needsACompany() {
        assertThrows(NullPointerException.class, () -> new Account(null, 1_000));
    }
}

package dailygrind.accounts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Catering account, hidden cases")
class AccountHiddenTest {
    private final Account acme = new Account("Acme Studio", 20_000);

    @Test
    @DisplayName("a blank company name is refused")
    void blankCompanyRefused() {
        assertThrows(IllegalArgumentException.class, () -> new Account("  ", 1_000));
    }

    @Test
    @DisplayName("a negative credit limit is refused")
    void negativeLimitRefused() {
        assertThrows(IllegalArgumentException.class, () -> new Account("Acme Studio", -1));
    }

    @Test
    @DisplayName("charges and payments of zero or less are refused")
    void nonPositiveAmountsRefused() {
        assertThrows(IllegalArgumentException.class, () -> acme.charge(0));
        acme.charge(500);
        assertThrows(IllegalArgumentException.class, () -> acme.pay(-50));
        assertEquals(500, acme.owedCents());
    }

    @Test
    @DisplayName("the limit cannot drop below what is owed")
    void limitCannotDropBelowOwed() {
        acme.charge(5_000);
        assertThrows(IllegalArgumentException.class, () -> acme.changeLimit(4_000));
        assertEquals(20_000, acme.limitCents());
    }

    @Test
    @DisplayName("the limit can drop to exactly what is owed")
    void limitCanMatchOwed() {
        acme.charge(5_000);
        acme.changeLimit(5_000);
        assertEquals(0, acme.availableCents());
    }

    @Test
    @DisplayName("a charge of exactly the credit left is accepted")
    void chargeExactlyTheCreditLeft() {
        acme.charge(20_000);
        assertEquals(0, acme.availableCents());
    }

    @Test
    @DisplayName("paying everything off lets the account close")
    void payOffThenClose() {
        acme.charge(500);
        acme.pay(500);
        acme.close();
        assertTrue(acme.isClosed());
    }

    @Test
    @DisplayName("a closed account takes no payments or limit changes")
    void closedAccountIsFrozen() {
        acme.close();
        assertThrows(IllegalStateException.class, () -> acme.pay(100));
        assertThrows(IllegalStateException.class, () -> acme.changeLimit(30_000));
    }
}

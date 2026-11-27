package dailygrind.bank;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BankAccount, hidden cases")
class BankAccountHiddenTest {
    @Test
    @DisplayName("a refused withdrawal leaves the balance unchanged")
    void refusedWithdrawalChangesNothing() {
        BankAccount account = new BankAccount("Daily Grind", 500);

        assertThrows(IllegalArgumentException.class, () -> account.withdraw(501));

        assertEquals(500, account.balanceCents());
    }

    @Test
    @DisplayName("withdrawing the whole balance leaves 0")
    void withdrawEverything() {
        BankAccount account = new BankAccount("Daily Grind", 500);

        account.withdraw(500);

        assertEquals(0, account.balanceCents());
    }

    @Test
    @DisplayName("a deposit of 0 cents is refused")
    void zeroDepositRefused() {
        BankAccount account = new BankAccount("Daily Grind", 500);

        assertThrows(IllegalArgumentException.class, () -> account.deposit(0));
    }

    @Test
    @DisplayName("a negative deposit is refused")
    void negativeDepositRefused() {
        BankAccount account = new BankAccount("Daily Grind", 500);

        assertThrows(IllegalArgumentException.class, () -> account.deposit(-100));
    }

    @Test
    @DisplayName("a withdrawal of 0 cents or less is refused")
    void nonPositiveWithdrawalRefused() {
        BankAccount account = new BankAccount("Daily Grind", 500);

        assertThrows(IllegalArgumentException.class, () -> account.withdraw(0));
        assertThrows(IllegalArgumentException.class, () -> account.withdraw(-5));
    }

    @Test
    @DisplayName("an account cannot open with a negative balance")
    void negativeOpeningRefused() {
        assertThrows(IllegalArgumentException.class, () -> new BankAccount("Daily Grind", -1));
    }

    @Test
    @DisplayName("an account needs an owner")
    void ownerRequired() {
        assertThrows(NullPointerException.class, () -> new BankAccount(null, 0));
    }

    @Test
    @DisplayName("a deposit into one account leaves another unchanged")
    void depositsStayInTheirAccount() {
        BankAccount cafe = new BankAccount("Daily Grind", 1_000);
        BankAccount maya = new BankAccount("Maya");

        maya.deposit(300);

        assertEquals(1_000, cafe.balanceCents());
        assertEquals(300, maya.balanceCents());
    }
}

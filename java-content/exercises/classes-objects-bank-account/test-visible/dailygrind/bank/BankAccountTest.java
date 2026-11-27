package dailygrind.bank;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BankAccount")
class BankAccountTest {
    @Test
    @DisplayName("opens with the balance it is given")
    void opensWithBalance() {
        BankAccount account = new BankAccount("Daily Grind", 50_000);

        assertEquals(50_000, account.balanceCents());
    }

    @Test
    @DisplayName("an account opened with only an owner starts at 0 cents")
    void ownerOnlyStartsAtZero() {
        BankAccount account = new BankAccount("Maya");

        assertEquals(0, account.balanceCents());
        assertEquals("Maya", account.owner());
    }

    @Test
    @DisplayName("a deposit adds to the balance")
    void depositAdds() {
        BankAccount account = new BankAccount("Daily Grind", 1_000);

        account.deposit(250);

        assertEquals(1_250, account.balanceCents());
    }

    @Test
    @DisplayName("a withdrawal takes money out")
    void withdrawalSubtracts() {
        BankAccount account = new BankAccount("Daily Grind", 1_000);

        account.withdraw(400);

        assertEquals(600, account.balanceCents());
    }

    @Test
    @DisplayName("two accounts keep separate balances")
    void separateBalances() {
        BankAccount cafe = new BankAccount("Daily Grind", 50_000);
        BankAccount maya = new BankAccount("Maya", 1_000);

        assertEquals(50_000, cafe.balanceCents(), "Opening Maya's account changed the café's balance");
        assertEquals(1_000, maya.balanceCents());
    }

    @Test
    @DisplayName("withdrawing more than the balance is refused")
    void overdraftRefused() {
        BankAccount account = new BankAccount("Daily Grind", 500);

        assertThrows(IllegalArgumentException.class, () -> account.withdraw(800));
    }
}

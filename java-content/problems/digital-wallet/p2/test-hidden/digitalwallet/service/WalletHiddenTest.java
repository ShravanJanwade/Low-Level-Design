package digitalwallet.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import digitalwallet.ManualClock;
import digitalwallet.exception.AccountNotFoundException;
import digitalwallet.exception.InsufficientFundsException;
import digitalwallet.repository.InMemoryTransactionLog;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Wallet, parts 1 and 2, hidden cases")
class WalletHiddenTest {
    private final Wallet wallet =
            new Wallet(new InMemoryTransactionLog(), new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));

    @Test
    @DisplayName("adding zero or a negative amount is refused")
    void depositMustBePositive() {
        String ana = wallet.openAccount("Ana");

        assertThrows(IllegalArgumentException.class, () -> wallet.addMoney(ana, 0));
        assertThrows(IllegalArgumentException.class, () -> wallet.addMoney(ana, -500));
        assertEquals(0, wallet.balance(ana));
    }

    @Test
    @DisplayName("a transfer of zero or a negative amount is refused")
    void transferMustBePositive() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 1_000);

        assertThrows(IllegalArgumentException.class, () -> wallet.transfer(ana, ben, 0));
        assertThrows(IllegalArgumentException.class, () -> wallet.transfer(ana, ben, -1));
        assertEquals(1_000, wallet.balance(ana));
    }

    @Test
    @DisplayName("an account cannot send money to itself")
    void noTransferToSelf() {
        String ana = wallet.openAccount("Ana");
        wallet.addMoney(ana, 1_000);

        assertThrows(IllegalArgumentException.class, () -> wallet.transfer(ana, ana, 100));
        assertEquals(1_000, wallet.balance(ana));
    }

    @Test
    @DisplayName("an unknown account id throws AccountNotFoundException everywhere")
    void unknownAccount() {
        String ana = wallet.openAccount("Ana");
        wallet.addMoney(ana, 1_000);

        assertThrows(AccountNotFoundException.class, () -> wallet.balance("A9"));
        assertThrows(AccountNotFoundException.class, () -> wallet.owner("A9"));
        assertThrows(AccountNotFoundException.class, () -> wallet.addMoney("A9", 100));
        assertThrows(AccountNotFoundException.class, () -> wallet.transfer(ana, "A9", 100));
        assertThrows(AccountNotFoundException.class, () -> wallet.transfer("A9", ana, 100));
        assertEquals(1_000, wallet.balance(ana));
    }

    @Test
    @DisplayName("an account needs an owner's name")
    void ownerRequired() {
        assertThrows(IllegalArgumentException.class, () -> wallet.openAccount(" "));
        assertThrows(IllegalArgumentException.class, () -> wallet.openAccount(null));
        assertEquals("A1", wallet.openAccount("Ana"), "a refused account uses up no id");
    }

    @Test
    @DisplayName("refused calls use up no transaction id")
    void refusedCallsUseNoId() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 300);

        assertThrows(InsufficientFundsException.class, () -> wallet.transfer(ana, ben, 301));
        assertThrows(IllegalArgumentException.class, () -> wallet.addMoney(ana, 0));

        assertEquals("T2", wallet.transfer(ana, ben, 300).id());
    }

    @Test
    @DisplayName("money received can be sent on")
    void receivedMoneyCanBeSent() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        String cy = wallet.openAccount("Cy");
        wallet.addMoney(ana, 1_000);

        wallet.transfer(ana, ben, 600);
        wallet.transfer(ben, cy, 600);

        assertEquals(400, wallet.balance(ana));
        assertEquals(0, wallet.balance(ben));
        assertEquals(600, wallet.balance(cy));
    }

    @Test
    @DisplayName("the wallet needs a log and a clock")
    void clockRequired() {
        assertThrows(NullPointerException.class, () -> new Wallet(new InMemoryTransactionLog(), null));
        assertThrows(NullPointerException.class, () -> new Wallet(null, new ManualClock(Instant.EPOCH)));
    }
}

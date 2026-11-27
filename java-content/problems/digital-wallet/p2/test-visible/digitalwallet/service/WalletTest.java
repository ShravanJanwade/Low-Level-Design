package digitalwallet.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import digitalwallet.ManualClock;
import digitalwallet.exception.InsufficientFundsException;
import digitalwallet.model.Deposit;
import digitalwallet.model.Transfer;
import digitalwallet.repository.InMemoryTransactionLog;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Wallet, parts 1 and 2")
class WalletTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final Wallet wallet = new Wallet(new InMemoryTransactionLog(), clock);

    @Test
    @DisplayName("accounts get the ids A1, A2 and so on, and start with a balance of zero")
    void newAccounts() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");

        assertEquals("A1", ana);
        assertEquals("A2", ben);
        assertEquals(0, wallet.balance(ana));
        assertEquals("Ben", wallet.owner(ben));
    }

    @Test
    @DisplayName("adding money raises the balance and returns the deposit")
    void addMoney() {
        String ana = wallet.openAccount("Ana");

        Deposit deposit = wallet.addMoney(ana, 10_000);

        assertEquals(10_000, wallet.balance(ana));
        assertEquals(new Deposit("T1", ana, 10_000, NINE_AM), deposit);
    }

    @Test
    @DisplayName("a transfer moves money from one account to the other")
    void transferMovesMoney() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 10_000);

        Transfer transfer = wallet.transfer(ana, ben, 2_500);

        assertEquals(7_500, wallet.balance(ana));
        assertEquals(2_500, wallet.balance(ben));
        assertEquals(new Transfer("T2", ana, ben, 2_500, NINE_AM), transfer);
    }

    @Test
    @DisplayName("a transfer of more than the balance is refused and changes nothing")
    void overdraftRefused() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 1_000);

        assertThrows(InsufficientFundsException.class, () -> wallet.transfer(ana, ben, 1_001));
        assertEquals(1_000, wallet.balance(ana));
        assertEquals(0, wallet.balance(ben));
    }

    @Test
    @DisplayName("transaction ids count up across deposits and transfers")
    void idsCountUp() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");

        String first = wallet.addMoney(ana, 500).id();
        String second = wallet.transfer(ana, ben, 200).id();
        String third = wallet.addMoney(ben, 100).id();

        assertEquals("T1", first);
        assertEquals("T2", second);
        assertEquals("T3", third);
    }

    @Test
    @DisplayName("each transaction is stamped with the time from the clock")
    void timeFromClock() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 500);
        clock.advance(Duration.ofMinutes(30));

        Transfer transfer = wallet.transfer(ana, ben, 200);

        assertEquals(NINE_AM.plus(Duration.ofMinutes(30)), transfer.time());
    }

    @Test
    @DisplayName("an account can send its whole balance and is left with exactly zero")
    void wholeBalance() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 4_200);

        wallet.transfer(ana, ben, 4_200);

        assertEquals(0, wallet.balance(ana));
        assertEquals(4_200, wallet.balance(ben));
    }
}

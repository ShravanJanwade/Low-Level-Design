package digitalwallet.service;

import static digitalwallet.spec.TransactionSpecs.amountAtLeast;
import static digitalwallet.spec.TransactionSpecs.amountAtMost;
import static digitalwallet.spec.TransactionSpecs.any;
import static digitalwallet.spec.TransactionSpecs.between;
import static digitalwallet.spec.TransactionSpecs.deposits;
import static digitalwallet.spec.TransactionSpecs.moneyIn;
import static digitalwallet.spec.TransactionSpecs.moneyOut;
import static digitalwallet.spec.TransactionSpecs.transfers;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import digitalwallet.ManualClock;
import digitalwallet.exception.AccountNotFoundException;
import digitalwallet.exception.InsufficientFundsException;
import digitalwallet.model.Deposit;
import digitalwallet.model.Transaction;
import digitalwallet.repository.InMemoryTransactionLog;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The same five transactions as HistoryTest: T1 to T5, five minutes apart from 09:00. */
@DisplayName("Wallet history, part 2, hidden cases")
class HistoryHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final Wallet wallet = new Wallet(new InMemoryTransactionLog(), clock);
    private String ana;
    private String ben;
    private String cy;

    @BeforeEach
    void fiveTransactions() {
        ana = wallet.openAccount("Ana");
        ben = wallet.openAccount("Ben");
        cy = wallet.openAccount("Cy");
        wallet.addMoney(ana, 10_000);
        later();
        wallet.transfer(ana, ben, 2_500);
        later();
        wallet.transfer(ana, cy, 4_000);
        later();
        wallet.transfer(ben, ana, 1_000);
        later();
        wallet.addMoney(ben, 5_000);
    }

    @Test
    @DisplayName("the history of an unknown account throws AccountNotFoundException")
    void unknownAccount() {
        assertThrows(AccountNotFoundException.class, () -> wallet.history("A9", any()));
    }

    @Test
    @DisplayName("a refused transfer leaves no trace in the history")
    void refusedTransferNotLogged() {
        assertThrows(InsufficientFundsException.class, () -> wallet.transfer(cy, ana, 4_001));

        assertEquals(List.of("T3"), ids(wallet.history(cy, any())));
    }

    @Test
    @DisplayName("deposits and transfers split an account's history by kind")
    void byKind() {
        assertEquals(List.of("T5"), ids(wallet.history(ben, deposits())));
        assertEquals(List.of("T2", "T4"), ids(wallet.history(ben, transfers())));
    }

    @Test
    @DisplayName("amountAtLeast and amountAtMost together keep a range, both ends included")
    void amountRange() {
        assertEquals(List.of("T2", "T3", "T4"), ids(wallet.history(ana, amountAtLeast(1_000).and(amountAtMost(4_000)))));
    }

    @Test
    @DisplayName("moneyIn and moneyOut of the same account never overlap")
    void inAndOutAreDisjoint() {
        assertEquals(List.of(), ids(wallet.history(ana, moneyIn(ana).and(moneyOut(ana)))));
        assertEquals(List.of("T1", "T2", "T3", "T4"), ids(wallet.history(ana, moneyIn(ana).or(moneyOut(ana)))));
    }

    @Test
    @DisplayName("between with the same start and end keeps nothing")
    void emptyWindow() {
        Instant tenPast = NINE_AM.plus(Duration.ofMinutes(10));

        assertEquals(List.of(), ids(wallet.history(ana, between(tenPast, tenPast))));
    }

    @Test
    @DisplayName("between refuses an end that comes before the start")
    void backwardsWindow() {
        assertThrows(IllegalArgumentException.class, () -> between(NINE_AM, NINE_AM.minusSeconds(1)));
    }

    @Test
    @DisplayName("the opposite of any() keeps nothing")
    void notAny() {
        assertEquals(List.of(), ids(wallet.history(ana, any().not())));
    }

    @Test
    @DisplayName("a rule can be checked on its own, without a wallet")
    void ruleOnItsOwn() {
        Deposit deposit = new Deposit("T9", "A1", 700, NINE_AM);

        assertEquals(true, moneyIn("A1").and(amountAtMost(700)).isSatisfiedBy(deposit));
        assertEquals(false, moneyOut("A1").or(transfers()).isSatisfiedBy(deposit));
    }

    @Test
    @DisplayName("history needs a rule, and and or need another rule")
    void missingRules() {
        assertThrows(NullPointerException.class, () -> wallet.history(ana, null));
        assertThrows(NullPointerException.class, () -> any().and(null));
        assertThrows(NullPointerException.class, () -> any().or(null));
    }

    @Test
    @DisplayName("the history is a list the caller cannot change")
    void historyIsReadOnly() {
        List<Transaction> history = wallet.history(ana, any());

        assertThrows(UnsupportedOperationException.class, () -> history.remove(0));
    }

    private void later() {
        clock.advance(Duration.ofMinutes(5));
    }

    private static List<String> ids(List<Transaction> transactions) {
        return transactions.stream().map(Transaction::id).toList();
    }
}

package digitalwallet.service;

import static digitalwallet.spec.TransactionSpecs.amountAtLeast;
import static digitalwallet.spec.TransactionSpecs.amountAtMost;
import static digitalwallet.spec.TransactionSpecs.any;
import static digitalwallet.spec.TransactionSpecs.between;
import static digitalwallet.spec.TransactionSpecs.deposits;
import static digitalwallet.spec.TransactionSpecs.involving;
import static digitalwallet.spec.TransactionSpecs.moneyIn;
import static digitalwallet.spec.TransactionSpecs.moneyOut;
import static digitalwallet.spec.TransactionSpecs.transfers;
import static org.junit.jupiter.api.Assertions.assertEquals;

import digitalwallet.ManualClock;
import digitalwallet.model.Transaction;
import digitalwallet.repository.InMemoryTransactionLog;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * Five transactions, five minutes apart from 09:00: T1 Ana adds 100.00, T2 Ana sends Ben 25.00, T3
 * Ana sends Cy 40.00, T4 Ben sends Ana 10.00, T5 Ben adds 50.00.
 */
@DisplayName("Wallet history, part 2")
class HistoryTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final InMemoryTransactionLog log = new InMemoryTransactionLog();
    private final Wallet wallet = new Wallet(log, clock);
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
    @DisplayName("history lists every transaction of the account, oldest first")
    void wholeHistory() {
        assertEquals(List.of("T1", "T2", "T3", "T4"), ids(wallet.history(ana, any())));
    }

    @Test
    @DisplayName("history leaves out transactions between other accounts")
    void onlyThisAccount() {
        assertEquals(List.of("T3"), ids(wallet.history(cy, any())));
    }

    @Test
    @DisplayName("moneyOut keeps only the transfers the account sent")
    void moneyOutRule() {
        assertEquals(List.of("T2", "T3"), ids(wallet.history(ana, moneyOut(ana))));
    }

    @Test
    @DisplayName("moneyIn keeps deposits and the transfers the account received")
    void moneyInRule() {
        assertEquals(List.of("T1", "T4"), ids(wallet.history(ana, moneyIn(ana))));
    }

    @Test
    @DisplayName("and, or and not combine small rules into bigger ones")
    void combinedRules() {
        assertEquals(List.of("T1"), ids(wallet.history(ana, moneyIn(ana).and(amountAtLeast(2_000)))));
        assertEquals(List.of("T1", "T4"), ids(wallet.history(ana, deposits().or(amountAtMost(1_000)))));
        assertEquals(List.of("T1"), ids(wallet.history(ana, transfers().not())));
    }

    @Test
    @DisplayName("between keeps transactions from the start time up to, but not including, the end")
    void betweenIsHalfOpen() {
        Instant start = NINE_AM.plus(Duration.ofMinutes(5));
        Instant end = NINE_AM.plus(Duration.ofMinutes(20));

        assertEquals(List.of("T2", "T4"), ids(wallet.history(ben, between(start, end))));
    }

    @Test
    @DisplayName("transfers with one other account are transfers involving that account")
    void transfersWithBen() {
        assertEquals(List.of("T2", "T4"), ids(wallet.history(ana, transfers().and(involving(ben)))));
    }

    @Test
    @DisplayName("every deposit and transfer is appended to the transaction log")
    void everythingIsLogged() {
        assertEquals(List.of("T1", "T2", "T3", "T4", "T5"), ids(log.matching(any())));
    }

    private void later() {
        clock.advance(Duration.ofMinutes(5));
    }

    private static List<String> ids(List<Transaction> transactions) {
        return transactions.stream().map(Transaction::id).toList();
    }
}

package digitalwallet.service;

import static digitalwallet.spec.TransactionSpecs.moneyOut;
import static org.junit.jupiter.api.Assertions.assertEquals;

import digitalwallet.ManualClock;
import digitalwallet.model.StatementLine;
import digitalwallet.repository.InMemoryTransactionLog;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Wallet statement")
class StatementTest {
    private final Wallet wallet = new Wallet(new InMemoryTransactionLog(), new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));

    @Test
    @DisplayName("each line shows the balance after it, even when a rule hides other lines")
    void runningBalance() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 1_000);
        wallet.transfer(ana, ben, 300);
        wallet.transfer(ben, ana, 100);
        wallet.transfer(ana, ben, 200);

        List<StatementLine> lines = wallet.statement(ana, moneyOut(ana));

        assertEquals(List.of(700L, 600L), lines.stream().map(StatementLine::balanceAfterCents).toList());
        assertEquals(List.of(-300L, -200L), lines.stream().map(StatementLine::changeCents).toList());
    }
}

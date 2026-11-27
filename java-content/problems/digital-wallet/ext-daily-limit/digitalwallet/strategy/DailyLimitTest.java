package digitalwallet.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import digitalwallet.ManualClock;
import digitalwallet.exception.LimitExceededException;
import digitalwallet.repository.InMemoryTransactionLog;
import digitalwallet.repository.TransactionLog;
import digitalwallet.service.Wallet;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("DailyLimit")
class DailyLimitTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final TransactionLog log = new InMemoryTransactionLog();
    private final Wallet wallet = new Wallet(log, new DailyLimit(log, clock, 1_000), clock);

    @Test
    @DisplayName("a transfer that would pass the daily limit is refused, and the limit starts again the next day")
    void limitPerDay() {
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        wallet.addMoney(ana, 5_000);
        wallet.transfer(ana, ben, 600);

        assertThrows(LimitExceededException.class, () -> wallet.transfer(ana, ben, 401));
        assertEquals(4_400, wallet.balance(ana));

        clock.advance(Duration.ofDays(1));
        wallet.transfer(ana, ben, 1_000);
        assertEquals(3_400, wallet.balance(ana));
    }
}

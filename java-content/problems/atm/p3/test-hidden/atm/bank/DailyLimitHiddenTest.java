package atm.bank;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import atm.ManualClock;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Daily limits, part 3, hidden cases")
class DailyLimitHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final InMemoryBank bank = new InMemoryBank(clock);

    @Test
    @DisplayName("a refused withdrawal does not count toward the limit")
    void aRefusalCostsNothing() {
        bank.openAccount("ACC", 20_000, 50_000);
        bank.issueCard("A", "1111", "ACC");
        assertThrows(InsufficientFundsException.class, () -> bank.withdraw("A", 30_000));
        bank.deposit("A", 30_000);

        bank.withdraw("A", 50_000);

        assertEquals(0, bank.balance("A"));
    }

    @Test
    @DisplayName("deposits do not raise the limit")
    void depositsDoNotRaiseTheLimit() {
        bank.openAccount("ACC", 100_000, 30_000);
        bank.issueCard("A", "1111", "ACC");
        bank.withdraw("A", 30_000);

        bank.deposit("A", 50_000);

        assertThrows(DailyLimitExceededException.class, () -> bank.withdraw("A", 1_000));
        assertEquals(120_000, bank.balance("A"));
    }

    @Test
    @DisplayName("each account can have its own limit, and the default is $500.00")
    void limitsPerAccount() {
        bank.openAccount("BIG", 500_000, 200_000);
        bank.openAccount("STANDARD", 500_000);
        bank.issueCard("B", "1111", "BIG");
        bank.issueCard("S", "2222", "STANDARD");

        bank.withdraw("B", 150_000);
        bank.withdraw("S", 50_000);

        assertThrows(DailyLimitExceededException.class, () -> bank.withdraw("S", 1_000));
        assertEquals(50_000, InMemoryBank.DEFAULT_DAILY_LIMIT_CENTS);
        bank.withdraw("B", 50_000);
    }

    @Test
    @DisplayName("a new day begins at midnight in the clock's time zone")
    void midnightInTheClocksZone() {
        ZonedClock sydney = new ZonedClock(Instant.parse("2026-03-02T12:59:59Z"), ZoneOffset.ofHours(11));
        InMemoryBank local = new InMemoryBank(sydney);
        local.openAccount("ACC", 100_000, 20_000);
        local.issueCard("A", "1111", "ACC");
        local.withdraw("A", 20_000);
        assertThrows(DailyLimitExceededException.class, () -> local.withdraw("A", 1_000));

        sydney.advance(Duration.ofSeconds(1));

        local.withdraw("A", 20_000);
        assertEquals(60_000, local.balance("A"));
    }

    @Test
    @DisplayName("a daily limit must be positive, and a bank needs a clock")
    void badSetupIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> bank.openAccount("ACC", 1_000, 0));
        assertThrows(NullPointerException.class, () -> new InMemoryBank(null));
    }

    /** A clock in a fixed time zone that moves only when the test says so. */
    private static final class ZonedClock extends Clock {
        private final ZoneId zone;
        private Instant now;

        ZonedClock(Instant start, ZoneId zone) {
            this.now = start;
            this.zone = zone;
        }

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return zone;
        }

        @Override
        public Clock withZone(ZoneId newZone) {
            return new ZonedClock(now, newZone);
        }
    }
}

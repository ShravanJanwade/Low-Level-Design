package atm.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import atm.ManualClock;
import atm.bank.DailyLimitExceededException;
import atm.bank.InMemoryBank;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Daily limits, part 3")
class DailyLimitTest {
    private static final Banknotes PLENTY =
            new Banknotes(Map.of(Denomination.FIFTY, 100, Denomination.TWENTY, 100, Denomination.TEN, 100));

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final InMemoryBank bank = new InMemoryBank(clock);

    private Atm signedIn(String cardNumber, String pin) {
        Atm atm = new Atm(bank, new CashDispenser(PLENTY));
        atm.insertCard(cardNumber);
        atm.enterPin(pin);
        return atm;
    }

    @Test
    @DisplayName("a withdrawal that would pass the daily limit is refused, and nothing changes")
    void overTheLimitChangesNothing() {
        bank.openAccount("ACC-1", 100_000, 50_000);
        bank.issueCard("A", "1111", "ACC-1");
        Atm atm = signedIn("A", "1111");
        atm.withdraw(30_000);
        atm.takeCash();
        Banknotes before = atm.notesLeft();

        assertThrows(DailyLimitExceededException.class, () -> atm.withdraw(30_000));

        assertEquals(70_000, atm.balance());
        assertEquals(before, atm.notesLeft());
        assertEquals(Banknotes.none(), atm.takeCash());
        atm.withdraw(20_000);
        assertEquals(50_000, atm.balance());
    }

    @Test
    @DisplayName("the limit starts again at midnight")
    void theLimitStartsAgainAtMidnight() {
        bank.openAccount("ACC-1", 100_000, 50_000);
        bank.issueCard("A", "1111", "ACC-1");
        Atm atm = signedIn("A", "1111");
        atm.withdraw(50_000);
        assertThrows(DailyLimitExceededException.class, () -> atm.withdraw(1_000));

        clock.advance(Duration.ofHours(15));

        atm.withdraw(50_000);
        assertEquals(0, atm.balance());
    }

    @Test
    @DisplayName("the limit belongs to the account, so two cards on it share one limit")
    void cardsOnOneAccountShareTheLimit() {
        bank.openAccount("JOINT", 100_000, 50_000);
        bank.issueCard("A", "1111", "JOINT");
        bank.issueCard("B", "2222", "JOINT");
        Atm first = signedIn("A", "1111");
        Atm second = signedIn("B", "2222");
        first.withdraw(30_000);

        assertThrows(DailyLimitExceededException.class, () -> second.withdraw(30_000));

        second.withdraw(20_000);
        assertEquals(50_000, second.balance());
    }
}

package dailygrind.library;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Your tests for the café's lending library. Add one test for each rule in the brief. */
@DisplayName("Library")
class LibraryTest {
    private final FakeClock clock = new FakeClock(Instant.parse("2026-03-02T10:00:00Z"));
    private final Library library = Libraries.open(clock);

    @Test
    @DisplayName("a book is due 14 days after it is borrowed")
    void dueInFourteenDays() {
        LocalDate due = library.borrow("Maya", "Dune");

        assertEquals(LocalDate.of(2026, 3, 16), due);
    }

    // Add your tests below: one rule each, named for that rule.
    // Move time forward with clock.advance(Duration.ofDays(...)).
}

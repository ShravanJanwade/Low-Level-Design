package dailygrind.library;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Tests for the café's lending library: one rule, or one side of an edge, per test. */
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

    @Test
    @DisplayName("a book on loan cannot be borrowed by someone else")
    void bookOnLoan() {
        library.borrow("Maya", "Dune");

        assertThrows(IllegalStateException.class, () -> library.borrow("Sam", "Dune"));
    }

    @Test
    @DisplayName("a member can have three books but not a fourth")
    void loanLimit() {
        library.borrow("Maya", "Dune");
        library.borrow("Maya", "Emma");
        library.borrow("Maya", "Beloved");

        assertThrows(IllegalStateException.class, () -> library.borrow("Maya", "Matilda"));
    }

    @Test
    @DisplayName("a book the shelf does not have cannot be borrowed")
    void unknownBook() {
        assertThrows(IllegalArgumentException.class, () -> library.borrow("Maya", "Hamlet"));
    }

    @Test
    @DisplayName("a book returned on its due date costs nothing")
    void returnedOnTime() {
        library.borrow("Maya", "Dune");
        clock.advance(Duration.ofDays(14));

        assertEquals(0, library.giveBack("Dune"));
    }

    @Test
    @DisplayName("each day late costs 10 cents")
    void returnedLate() {
        library.borrow("Maya", "Dune");
        clock.advance(Duration.ofDays(17));

        assertEquals(30, library.giveBack("Dune"));
    }

    @Test
    @DisplayName("a book that is not on loan cannot be given back")
    void notOnLoan() {
        assertThrows(IllegalStateException.class, () -> library.giveBack("Dune"));
    }
}

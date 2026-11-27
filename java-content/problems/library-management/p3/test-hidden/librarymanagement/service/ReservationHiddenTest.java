package librarymanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import librarymanagement.ManualClock;
import librarymanagement.exception.MemberNotFoundException;
import librarymanagement.fine.CappedFine;
import librarymanagement.fine.PerDayFine;
import librarymanagement.model.Book;
import librarymanagement.model.Loan;
import librarymanagement.model.Member;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;

@DisplayName("Reservations and fine policies, part 2, hidden cases")
class ReservationHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T10:00:00Z"));
    private Library library;

    @BeforeEach
    void stock() {
        library = new Library(new InMemoryBookRepository(), new InMemoryMemberRepository(), new PerDayFine(25), clock);
        library.addBook(new Book("B1", "Effective Java", "Joshua Bloch"));
        library.addMember(new Member("M1", "Ana"));
        library.addMember(new Member("M2", "Bo"));
        library.addMember(new Member("M3", "Cy"));
    }

    @Test
    @DisplayName("a member cannot reserve the same book twice")
    void noDoubleReservation() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");

        assertThrows(IllegalStateException.class, () -> library.reserve("M2", "B1"));
    }

    @Test
    @DisplayName("the member who has the book cannot reserve it")
    void holderCannotReserve() {
        library.borrow("M1", "B1");

        assertThrows(IllegalStateException.class, () -> library.reserve("M1", "B1"));
    }

    @Test
    @DisplayName("a member can join the line for a book that is held for someone else")
    void reserveAHeldBook() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");
        library.giveBack("B1");

        library.reserve("M3", "B1");
        library.borrow("M2", "B1");
        library.giveBack("B1");

        assertEquals(Optional.of("M3"), library.heldFor("B1"));
    }

    @Test
    @DisplayName("a returned book with nobody waiting goes back on the shelf")
    void backOnTheShelf() {
        library.borrow("M1", "B1");

        library.giveBack("B1");

        assertEquals(Optional.empty(), library.heldFor("B1"));
        assertTrue(library.isAvailable("B1"));
    }

    @Test
    @DisplayName("reserving for an unknown member is refused")
    void unknownMember() {
        library.borrow("M1", "B1");

        assertThrows(MemberNotFoundException.class, () -> library.reserve("M9", "B1"));
    }

    @Test
    @DisplayName("PerDayFine charges nothing for an early return")
    void earlyReturn() {
        Loan loan = new Loan("B1", "M1", LocalDate.of(2026, 3, 2), LocalDate.of(2026, 3, 16));

        assertEquals(0, new PerDayFine(25).fineCents(loan, LocalDate.of(2026, 3, 5)));
    }

    @Test
    @DisplayName("PerDayFine refuses a negative rate")
    void negativeRate() {
        assertThrows(IllegalArgumentException.class, () -> new PerDayFine(-1));
    }

    @Test
    @DisplayName("CappedFine refuses a negative cap")
    void negativeCap() {
        assertThrows(IllegalArgumentException.class, () -> new CappedFine(new PerDayFine(25), -1));
    }

    @Test
    @DisplayName("CappedFine charges the wrapped fine while it is under the cap")
    void underTheCap() {
        Loan loan = new Loan("B1", "M1", LocalDate.of(2026, 3, 2), LocalDate.of(2026, 3, 16));

        assertEquals(75, new CappedFine(new PerDayFine(25), 500).fineCents(loan, LocalDate.of(2026, 3, 19)));
    }
}

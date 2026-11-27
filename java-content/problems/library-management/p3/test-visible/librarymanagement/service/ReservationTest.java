package librarymanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import librarymanagement.ManualClock;
import librarymanagement.exception.BookUnavailableException;
import librarymanagement.fine.CappedFine;
import librarymanagement.fine.FinePolicy;
import librarymanagement.fine.PerDayFine;
import librarymanagement.model.Book;
import librarymanagement.model.Member;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;

@DisplayName("Reservations and fine policies, part 2")
class ReservationTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T10:00:00Z"));
    private Library library;

    @BeforeEach
    void stock() {
        library = libraryWith(new PerDayFine(25));
    }

    @Test
    @DisplayName("a member can reserve a book that is out, and it is held for them when it comes back")
    void reserveAndHold() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");

        library.giveBack("B1");

        assertEquals(Optional.of("M2"), library.heldFor("B1"));
        assertFalse(library.isAvailable("B1"));
        assertEquals("M2", library.borrow("M2", "B1").memberId());
    }

    @Test
    @DisplayName("a held book cannot be borrowed by anyone else")
    void heldBookIsNotForOthers() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");
        library.giveBack("B1");

        assertThrows(BookUnavailableException.class, () -> library.borrow("M3", "B1"));
    }

    @Test
    @DisplayName("reservations are served in the order they were made")
    void firstComeFirstServed() {
        library.borrow("M1", "B1");
        library.reserve("M3", "B1");
        library.reserve("M2", "B1");

        library.giveBack("B1");
        assertEquals(Optional.of("M3"), library.heldFor("B1"));
        library.borrow("M3", "B1");
        library.giveBack("B1");

        assertEquals(Optional.of("M2"), library.heldFor("B1"));
    }

    @Test
    @DisplayName("reserving a book that is on the shelf is refused")
    void onTheShelf() {
        assertThrows(IllegalStateException.class, () -> library.reserve("M2", "B1"));
    }

    @Test
    @DisplayName("the library charges whatever fine policy it was given")
    void injectedPolicy() {
        Library flatFee = libraryWith((loan, returnedOn) -> 999);
        flatFee.borrow("M1", "B1");

        assertEquals(999, flatFee.giveBack("B1").fineCents());
    }

    @Test
    @DisplayName("a capped fine never charges more than its cap")
    void cappedFine() {
        Library capped = libraryWith(new CappedFine(new PerDayFine(25), 500));
        capped.borrow("M1", "B1");
        clock.advanceDays(14 + 40);

        assertEquals(500, capped.giveBack("B1").fineCents());
    }

    private Library libraryWith(FinePolicy fines) {
        Library created = new Library(new InMemoryBookRepository(), new InMemoryMemberRepository(), fines, clock);
        created.addBook(new Book("B1", "Effective Java", "Joshua Bloch"));
        created.addBook(new Book("B2", "Refactoring", "Martin Fowler"));
        created.addMember(new Member("M1", "Ana"));
        created.addMember(new Member("M2", "Bo"));
        created.addMember(new Member("M3", "Cy"));
        return created;
    }
}

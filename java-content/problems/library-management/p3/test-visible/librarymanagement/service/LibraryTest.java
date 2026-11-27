package librarymanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import librarymanagement.ManualClock;
import librarymanagement.exception.BookUnavailableException;
import librarymanagement.fine.PerDayFine;
import librarymanagement.model.Book;
import librarymanagement.model.Loan;
import librarymanagement.model.Member;
import librarymanagement.model.ReturnReceipt;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;
import librarymanagement.search.TitleContains;
import librarymanagement.search.WrittenBy;

@DisplayName("Library, part 1")
class LibraryTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T10:00:00Z"));
    private Library library;

    @BeforeEach
    void stock() {
        library = new Library(new InMemoryBookRepository(), new InMemoryMemberRepository(), new PerDayFine(25), clock);
        library.addBook(new Book("B1", "Effective Java", "Joshua Bloch"));
        library.addBook(new Book("B2", "Java Concurrency in Practice", "Brian Goetz"));
        library.addBook(new Book("B3", "Refactoring", "Martin Fowler"));
        library.addMember(new Member("M1", "Ana"));
        library.addMember(new Member("M2", "Bo"));
    }

    @Test
    @DisplayName("a borrowed book is due back 14 days later")
    void dueInFourteenDays() {
        Loan loan = library.borrow("M1", "B1");

        assertEquals(LocalDate.of(2026, 3, 2), loan.borrowedOn());
        assertEquals(LocalDate.of(2026, 3, 16), loan.dueOn());
    }

    @Test
    @DisplayName("a borrowed book is off the shelf until it comes back")
    void offTheShelf() {
        library.borrow("M1", "B1");
        assertFalse(library.isAvailable("B1"));

        library.giveBack("B1");

        assertTrue(library.isAvailable("B1"));
    }

    @Test
    @DisplayName("a book out on loan cannot be borrowed by another member")
    void alreadyOut() {
        library.borrow("M1", "B1");

        assertThrows(BookUnavailableException.class, () -> library.borrow("M2", "B1"));
    }

    @Test
    @DisplayName("a book returned on its due date costs nothing")
    void onTime() {
        library.borrow("M1", "B1");
        clock.advanceDays(14);

        ReturnReceipt receipt = library.giveBack("B1");

        assertEquals(0, receipt.daysLate());
        assertEquals(0, receipt.fineCents());
    }

    @Test
    @DisplayName("each day late costs 25 cents")
    void lateFine() {
        library.borrow("M1", "B1");
        clock.advanceDays(17);

        ReturnReceipt receipt = library.giveBack("B1");

        assertEquals(3, receipt.daysLate());
        assertEquals(75, receipt.fineCents());
    }

    @Test
    @DisplayName("search finds every title that contains the words, ignoring case")
    void searchByTitle() {
        List<Book> found = library.search(new TitleContains("JAVA"));

        assertEquals(List.of("B1", "B2"), found.stream().map(Book::id).toList());
    }

    @Test
    @DisplayName("specifications combine with and")
    void combinedSearch() {
        List<Book> found = library.search(new TitleContains("java").and(new WrittenBy("brian goetz")));

        assertEquals(List.of("B2"), found.stream().map(Book::id).toList());
    }
}

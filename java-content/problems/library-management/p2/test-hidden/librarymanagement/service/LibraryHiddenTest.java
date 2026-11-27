package librarymanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import librarymanagement.ManualClock;
import librarymanagement.exception.BookNotFoundException;
import librarymanagement.exception.BookUnavailableException;
import librarymanagement.exception.MemberNotFoundException;
import librarymanagement.fine.PerDayFine;
import librarymanagement.model.Book;
import librarymanagement.model.Member;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;
import librarymanagement.search.TitleContains;
import librarymanagement.search.WrittenBy;

@DisplayName("Library, part 1, hidden cases")
class LibraryHiddenTest {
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
    @DisplayName("a loan for an unknown member is refused")
    void unknownMember() {
        assertThrows(MemberNotFoundException.class, () -> library.borrow("M9", "B1"));
    }

    @Test
    @DisplayName("a loan of an unknown book is refused")
    void unknownBook() {
        assertThrows(BookNotFoundException.class, () -> library.borrow("M1", "B9"));
    }

    @Test
    @DisplayName("returning a book that is not on loan is refused")
    void notOnLoan() {
        assertThrows(IllegalStateException.class, () -> library.giveBack("B1"));
    }

    @Test
    @DisplayName("a book id can be added only once")
    void duplicateBook() {
        assertThrows(IllegalArgumentException.class, () -> library.addBook(new Book("B1", "Another", "Someone")));
    }

    @Test
    @DisplayName("a member id can be added only once")
    void duplicateMember() {
        assertThrows(IllegalArgumentException.class, () -> library.addMember(new Member("M1", "Cy")));
    }

    @Test
    @DisplayName("search results are sorted by title, then by book id")
    void sortedResults() {
        library.addBook(new Book("B0", "Effective Java", "Joshua Bloch"));

        List<Book> found = library.search(new TitleContains("java"));

        assertEquals(List.of("B0", "B1", "B2"), found.stream().map(Book::id).toList());
    }

    @Test
    @DisplayName("a refused loan changes nothing, and the book goes to the next member once it is back")
    void refusedLoanChangesNothing() {
        library.borrow("M1", "B1");
        assertThrows(BookUnavailableException.class, () -> library.borrow("M2", "B1"));

        library.giveBack("B1");

        assertEquals("M2", library.borrow("M2", "B1").memberId());
    }

    @Test
    @DisplayName("a member can borrow several books at once")
    void severalBooks() {
        library.borrow("M1", "B1");
        library.borrow("M1", "B2");
        library.borrow("M1", "B3");

        assertTrue(library.search(new TitleContains("a")).stream().noneMatch(book -> library.isAvailable(book.id())));
    }

    @Test
    @DisplayName("a fine counts every late day, across the end of a month")
    void longFine() {
        library.borrow("M1", "B1");
        clock.advanceDays(14 + 40);

        assertEquals(1_000, library.giveBack("B1").fineCents());
    }

    @Test
    @DisplayName("a blank title search is refused")
    void blankSearch() {
        assertThrows(IllegalArgumentException.class, () -> new TitleContains(" "));
    }

    @Test
    @DisplayName("WrittenBy matches the whole author name, not part of it")
    void wholeAuthorName() {
        assertEquals(List.of(), library.search(new WrittenBy("Goetz")));
    }
}

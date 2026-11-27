package librarymanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import librarymanagement.ManualClock;
import librarymanagement.fine.PerDayFine;
import librarymanagement.model.Book;
import librarymanagement.model.Member;
import librarymanagement.notify.NoticeBoard;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;

@DisplayName("Notifying the next reader, part 3, hidden cases")
class NotificationHiddenTest {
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
    @DisplayName("cancelling the only reservation of a held book puts it back on the shelf")
    void lastCancelFreesTheBook() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");
        library.giveBack("B1");

        library.cancelReservation("M2", "B1");

        assertEquals(Optional.empty(), library.heldFor("B1"));
        assertTrue(library.isAvailable("B1"));
    }

    @Test
    @DisplayName("cancelling a reservation that does not exist is refused")
    void noSuchReservation() {
        library.borrow("M1", "B1");

        assertThrows(IllegalStateException.class, () -> library.cancelReservation("M2", "B1"));
    }

    @Test
    @DisplayName("a member who leaves the line is skipped when the book comes back")
    void leaverIsSkipped() {
        NoticeBoard board = new NoticeBoard();
        library.subscribe(board);
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");
        library.reserve("M3", "B1");

        library.cancelReservation("M2", "B1");
        library.giveBack("B1");

        assertEquals(Optional.of("M3"), library.heldFor("B1"));
        assertEquals(1, board.notices().size());
    }

    @Test
    @DisplayName("listeners are told after the hold is set, so they can see who it is for")
    void holdIsSetBeforeTheNotice() {
        List<String> seen = new ArrayList<>();
        library.subscribe((member, book) -> seen.add(library.heldFor(book.id()).orElse("nobody")));
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");

        library.giveBack("B1");

        assertEquals(List.of("M2"), seen);
    }

    @Test
    @DisplayName("a listener that subscribes later hears only later news")
    void lateSubscriber() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");
        library.giveBack("B1");
        NoticeBoard late = new NoticeBoard();
        library.subscribe(late);

        library.borrow("M2", "B1");
        library.reserve("M3", "B1");
        library.giveBack("B1");

        assertEquals(List.of("Cy: \"Effective Java\" is waiting for you at the desk"), late.notices());
    }

    @Test
    @DisplayName("a missing listener is refused")
    void nullListener() {
        assertThrows(NullPointerException.class, () -> library.subscribe(null));
    }
}

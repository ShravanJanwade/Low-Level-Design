package librarymanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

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

@DisplayName("Notifying the next reader, part 3")
class NotificationTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T10:00:00Z"));
    private final NoticeBoard board = new NoticeBoard();
    private Library library;

    @BeforeEach
    void stock() {
        library = new Library(new InMemoryBookRepository(), new InMemoryMemberRepository(), new PerDayFine(25), clock);
        library.addBook(new Book("B1", "Effective Java", "Joshua Bloch"));
        library.addMember(new Member("M1", "Ana"));
        library.addMember(new Member("M2", "Bo"));
        library.addMember(new Member("M3", "Cy"));
        library.subscribe(board);
    }

    @Test
    @DisplayName("the next reader is told when a reserved book comes back")
    void nextReaderIsTold() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");

        library.giveBack("B1");

        assertEquals(List.of("Bo: \"Effective Java\" is waiting for you at the desk"), board.notices());
    }

    @Test
    @DisplayName("nobody is told when a book nobody reserved comes back")
    void noReservationNoNotice() {
        library.borrow("M1", "B1");

        library.giveBack("B1");

        assertEquals(List.of(), board.notices());
    }

    @Test
    @DisplayName("every subscribed listener hears the news")
    void everyListener() {
        List<String> secondListener = new ArrayList<>();
        library.subscribe((member, book) -> secondListener.add(member.id() + " " + book.id()));
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");

        library.giveBack("B1");

        assertEquals(1, board.notices().size());
        assertEquals(List.of("M2 B1"), secondListener);
    }

    @Test
    @DisplayName("cancelling a held reservation passes the book to the next reader and tells them")
    void cancelPassesTheHold() {
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");
        library.reserve("M3", "B1");
        library.giveBack("B1");

        library.cancelReservation("M2", "B1");

        assertEquals(Optional.of("M3"), library.heldFor("B1"));
        assertEquals("Cy: \"Effective Java\" is waiting for you at the desk", board.notices().get(1));
    }
}

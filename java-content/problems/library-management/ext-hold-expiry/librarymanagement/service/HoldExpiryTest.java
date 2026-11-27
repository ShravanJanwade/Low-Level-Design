package librarymanagement.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import librarymanagement.ManualClock;
import librarymanagement.fine.PerDayFine;
import librarymanagement.model.Book;
import librarymanagement.model.Member;
import librarymanagement.repository.InMemoryBookRepository;
import librarymanagement.repository.InMemoryMemberRepository;

@DisplayName("Holds that expire")
class HoldExpiryTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T10:00:00Z"));
    private Library library;

    @BeforeEach
    void stock() {
        library = new Library(new InMemoryBookRepository(), new InMemoryMemberRepository(), new PerDayFine(25), clock);
        library.addBook(new Book("B1", "Effective Java", "Joshua Bloch"));
        library.addMember(new Member("M1", "Ana"));
        library.addMember(new Member("M2", "Bo"));
        library.addMember(new Member("M3", "Cy"));
        library.borrow("M1", "B1");
        library.reserve("M2", "B1");
        library.reserve("M3", "B1");
        library.giveBack("B1");
    }

    @Test
    @DisplayName("a hold lasts until the end of its third day")
    void holdLastsThreeDays() {
        clock.advanceDays(3);

        library.expireHolds();

        assertEquals(Optional.of("M2"), library.heldFor("B1"));
    }

    @Test
    @DisplayName("an uncollected hold passes to the next reader")
    void holdPassesOn() {
        clock.advanceDays(4);

        library.expireHolds();

        assertEquals(Optional.of("M3"), library.heldFor("B1"));
    }

    @Test
    @DisplayName("the last uncollected hold puts the book back on the shelf")
    void lastHoldFreesTheBook() {
        clock.advanceDays(4);
        library.expireHolds();
        clock.advanceDays(4);

        library.expireHolds();

        assertTrue(library.isAvailable("B1"));
    }
}

package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.SmallestFitSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MeetingScheduler with cleanup time")
class CleanupTimeTest {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);

    private final MeetingScheduler scheduler = new MeetingScheduler(
            List.of(new Room("Focus", 2), new Room("Huddle", 4)), new SmallestFitSelector(), Duration.ofMinutes(10));

    @Test
    @DisplayName("a room needs its cleanup time before the next meeting, so a back-to-back one moves")
    void backToBackMovesRooms() {
        book("Design review", slot(9, 0, 10, 0), "Ana", "Ben");

        Meeting next = book("Sales sync", slot(10, 0, 11, 0), "Dev", "Eve");

        assertEquals("Huddle", next.roomId());
    }

    @Test
    @DisplayName("people need no cleanup time, so their meetings can still be back to back")
    void peopleMayGoBackToBack() {
        book("Design review", slot(9, 0, 10, 0), "Ana", "Ben");

        Meeting next = book("Retro", slot(10, 0, 11, 0), "Ana", "Ben");

        assertEquals("Huddle", next.roomId());
    }

    @Test
    @DisplayName("the earliest slot waits for a room's cleanup, even after a meeting that ended before the window")
    void searchWaitsForCleanup() {
        book("Early call", slot(8, 0, 9, 0), "Fay", "Gus", "Hal");

        Optional<TimeSlot> found = scheduler.findEarliestSlot(Set.of("Ana", "Ben", "Chen"), Duration.ofMinutes(30), slot(9, 0, 12, 0));

        assertEquals(Optional.of(slot(9, 10, 9, 40)), found);
    }

    private Meeting book(String title, TimeSlot slot, String... people) {
        return scheduler.book(new MeetingRequest(title, Set.of(people), slot));
    }

    private static TimeSlot slot(int startHour, int startMinute, int endHour, int endMinute) {
        return new TimeSlot(MONDAY.atTime(startHour, startMinute), MONDAY.atTime(endHour, endMinute));
    }
}

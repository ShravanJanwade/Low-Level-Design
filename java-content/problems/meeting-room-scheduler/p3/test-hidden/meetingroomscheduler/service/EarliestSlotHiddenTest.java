package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import meetingroomscheduler.model.Frequency;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Recurrence;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.SmallestFitSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MeetingScheduler, part 3, hidden cases")
class EarliestSlotHiddenTest {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);
    private static final Duration HALF_HOUR = Duration.ofMinutes(30);
    private static final TimeSlot MORNING = slot(0, 9, 0, 12, 0);

    private final MeetingScheduler scheduler = new MeetingScheduler(
            List.of(new Room("Focus", 2), new Room("Huddle", 4)), new SmallestFitSelector());

    @Test
    @DisplayName("a meeting that began before the window still blocks the window's start")
    void meetingFromBeforeTheWindow() {
        book("Breakfast", slot(0, 8, 30, 9, 30), "Ana");

        assertEquals(Optional.of(slot(0, 9, 30, 10, 0)), scheduler.findEarliestSlot(Set.of("Ana"), HALF_HOUR, MORNING));
    }

    @Test
    @DisplayName("a slot may end exactly when the window ends")
    void endsAtTheWindowsEnd() {
        book("Workshop", slot(0, 9, 0, 11, 30), "Ana");

        assertEquals(Optional.of(slot(0, 11, 30, 12, 0)), scheduler.findEarliestSlot(Set.of("Ana"), HALF_HOUR, MORNING));
    }

    @Test
    @DisplayName("people with no meetings at all are free from the window's start")
    void unknownPeopleAreFree() {
        assertEquals(Optional.of(slot(0, 9, 0, 9, 30)), scheduler.findEarliestSlot(Set.of("Zoe", "Yan"), HALF_HOUR, MORNING));
    }

    @Test
    @DisplayName("busy people who are not invited do not block the search")
    void othersDoNotBlock() {
        book("Design review", slot(0, 9, 0, 10, 0), "Ben", "Chen");

        assertEquals(Optional.of(slot(0, 9, 0, 9, 30)), scheduler.findEarliestSlot(Set.of("Ana"), HALF_HOUR, MORNING));
    }

    @Test
    @DisplayName("a meeting longer than the window finds nothing")
    void longerThanTheWindow() {
        assertEquals(Optional.empty(), scheduler.findEarliestSlot(Set.of("Ana"), Duration.ofHours(4), MORNING));
    }

    @Test
    @DisplayName("a room that is too small does not count as free")
    void smallRoomsDoNotCount() {
        book("Workshop", slot(0, 9, 0, 12, 0), "Fay", "Gus", "Hal");

        assertEquals(Optional.empty(), scheduler.findEarliestSlot(Set.of("Ana", "Ben", "Chen"), HALF_HOUR, MORNING));
    }

    @Test
    @DisplayName("the occurrences of a series block the search on their dates")
    void seriesBlocksTheSearch() {
        scheduler.bookRecurring(new MeetingRequest("Stand-up", Set.of("Ana"), slot(0, 9, 0, 9, 30)),
                new Recurrence(Frequency.WEEKLY, 2));

        Optional<TimeSlot> found = scheduler.findEarliestSlot(Set.of("Ana"), HALF_HOUR, slot(7, 9, 0, 12, 0));

        assertEquals(Optional.of(slot(7, 9, 30, 10, 0)), found);
    }

    @Test
    @DisplayName("a suggested slot can be booked straight away")
    void suggestedSlotCanBeBooked() {
        book("Design review", slot(0, 9, 0, 10, 0), "Ana", "Ben");
        TimeSlot found = scheduler.findEarliestSlot(Set.of("Ana", "Ben", "Chen"), HALF_HOUR, MORNING).orElseThrow();

        Meeting booked = scheduler.book(new MeetingRequest("Follow-up", Set.of("Ana", "Ben", "Chen"), found));

        assertEquals(slot(0, 10, 0, 10, 30), booked.slot());
        assertEquals("Huddle", booked.roomId());
    }

    @Test
    @DisplayName("the search rejects no people, a blank name, and a length of zero or less")
    void rejectsBadInput() {
        assertThrows(IllegalArgumentException.class, () -> scheduler.findEarliestSlot(Set.of(), HALF_HOUR, MORNING));
        assertThrows(IllegalArgumentException.class, () -> scheduler.findEarliestSlot(Set.of(" "), HALF_HOUR, MORNING));
        assertThrows(IllegalArgumentException.class, () -> scheduler.findEarliestSlot(Set.of("Ana"), Duration.ZERO, MORNING));
        assertThrows(IllegalArgumentException.class,
                () -> scheduler.findEarliestSlot(Set.of("Ana"), Duration.ofMinutes(-5), MORNING));
        assertThrows(NullPointerException.class, () -> scheduler.findEarliestSlot(Set.of("Ana"), HALF_HOUR, null));
    }

    private void book(String title, TimeSlot slot, String... people) {
        scheduler.book(new MeetingRequest(title, Set.of(people), slot));
    }

    private static TimeSlot slot(int daysAfterMonday, int startHour, int startMinute, int endHour, int endMinute) {
        LocalDate day = MONDAY.plusDays(daysAfterMonday);
        return new TimeSlot(day.atTime(startHour, startMinute), day.atTime(endHour, endMinute));
    }
}

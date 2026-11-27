package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.SmallestFitSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MeetingScheduler, part 3: the earliest common free slot")
class EarliestSlotTest {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);
    private static final Duration HALF_HOUR = Duration.ofMinutes(30);
    private static final TimeSlot MORNING = slot(9, 0, 12, 0);

    private final MeetingScheduler scheduler = new MeetingScheduler(
            List.of(new Room("Focus", 2), new Room("Huddle", 4), new Room("Board", 10)), new SmallestFitSelector());

    @Test
    @DisplayName("the earliest slot starts at the window's start when everyone and a room are free")
    void freeFromTheStart() {
        Optional<TimeSlot> found = scheduler.findEarliestSlot(Set.of("Ana", "Ben"), HALF_HOUR, MORNING);

        assertEquals(Optional.of(slot(9, 0, 9, 30)), found);
    }

    @Test
    @DisplayName("the earliest slot starts when the last busy attendee's meeting ends")
    void startsWhenTheLastMeetingEnds() {
        book("Design review", slot(9, 0, 10, 0), "Ana", "Chen");
        book("Sales sync", slot(9, 30, 10, 30), "Ben", "Dev");

        Optional<TimeSlot> found = scheduler.findEarliestSlot(Set.of("Ana", "Ben"), HALF_HOUR, MORNING);

        assertEquals(Optional.of(slot(10, 30, 11, 0)), found);
    }

    @Test
    @DisplayName("a gap too short for the meeting is skipped")
    void shortGapIsSkipped() {
        book("Stand-up", slot(9, 0, 9, 30), "Ana");
        book("Interview", slot(9, 45, 10, 30), "Ana");

        Optional<TimeSlot> found = scheduler.findEarliestSlot(Set.of("Ana", "Ben"), HALF_HOUR, MORNING);

        assertEquals(Optional.of(slot(10, 30, 11, 0)), found);
    }

    @Test
    @DisplayName("a slot needs a free room that seats everyone, not only free people")
    void needsARoomThatFits() {
        book("Planning", slot(9, 0, 9, 45), "Fay", "Gus", "Hal");
        book("Board meeting", slot(9, 0, 10, 0), "Ivy", "Jon", "Kai");

        Optional<TimeSlot> found = scheduler.findEarliestSlot(Set.of("Ana", "Ben", "Chen"), HALF_HOUR, MORNING);

        assertEquals(Optional.of(slot(9, 45, 10, 15)), found);
    }

    @Test
    @DisplayName("when no common free slot fits in the window, the answer is empty")
    void noSlotInTheWindow() {
        book("Workshop", slot(9, 0, 11, 45), "Ana");

        Optional<TimeSlot> found = scheduler.findEarliestSlot(Set.of("Ana", "Ben"), HALF_HOUR, MORNING);

        assertEquals(Optional.empty(), found);
    }

    private void book(String title, TimeSlot slot, String... people) {
        scheduler.book(new MeetingRequest(title, Set.of(people), slot));
    }

    private static TimeSlot slot(int startHour, int startMinute, int endHour, int endMinute) {
        return new TimeSlot(MONDAY.atTime(startHour, startMinute), MONDAY.atTime(endHour, endMinute));
    }
}

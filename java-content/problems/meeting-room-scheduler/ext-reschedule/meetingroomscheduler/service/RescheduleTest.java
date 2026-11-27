package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.SmallestFitSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MeetingScheduler.reschedule")
class RescheduleTest {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);

    private final MeetingScheduler scheduler = new MeetingScheduler(
            List.of(new Room("Focus", 2), new Room("Huddle", 4)), new SmallestFitSelector());

    @Test
    @DisplayName("a moved meeting keeps its id and frees its old time")
    void moveKeepsTheId() {
        Meeting review = book("Design review", slot(9, 0, 10, 0), "Ana", "Ben");

        Meeting moved = scheduler.reschedule(review.id(), slot(14, 0, 15, 0));

        assertEquals(review.id(), moved.id());
        assertEquals(List.of(moved), scheduler.meetingsOf("Ana"));
    }

    @Test
    @DisplayName("a meeting can move to a time that overlaps its own old slot")
    void moveOverItsOwnSlot() {
        Meeting review = book("Design review", slot(9, 0, 10, 0), "Ana", "Ben");

        Meeting moved = scheduler.reschedule(review.id(), slot(9, 30, 10, 30));

        assertEquals(slot(9, 30, 10, 30), moved.slot());
        assertEquals("Focus", moved.roomId());
    }

    @Test
    @DisplayName("a move that cannot be booked leaves the meeting where it was")
    void refusedMoveChangesNothing() {
        Meeting review = book("Design review", slot(9, 0, 10, 0), "Ana", "Ben");
        book("1:1", slot(14, 0, 15, 0), "Ana", "Dev");

        assertThrows(AttendeeBusyException.class, () -> scheduler.reschedule(review.id(), slot(14, 30, 15, 30)));
        assertEquals(List.of(review), scheduler.meetingsIn("Focus").subList(0, 1));
        assertEquals(review, scheduler.meetingsOf("Ben").get(0));
    }

    private Meeting book(String title, TimeSlot slot, String... people) {
        return scheduler.book(new MeetingRequest(title, Set.of(people), slot));
    }

    private static TimeSlot slot(int startHour, int startMinute, int endHour, int endMinute) {
        return new TimeSlot(MONDAY.atTime(startHour, startMinute), MONDAY.atTime(endHour, endMinute));
    }
}

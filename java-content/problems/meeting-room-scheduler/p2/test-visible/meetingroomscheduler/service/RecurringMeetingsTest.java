package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.model.Frequency;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.MeetingSeries;
import meetingroomscheduler.model.Recurrence;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.SmallestFitSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MeetingScheduler, part 2: recurring meetings")
class RecurringMeetingsTest {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);
    private static final Recurrence FOUR_WEEKS = new Recurrence(Frequency.WEEKLY, 4);

    private final MeetingScheduler scheduler = new MeetingScheduler(
            List.of(new Room("Focus", 2), new Room("Huddle", 4), new Room("Board", 10)), new SmallestFitSelector());

    @Test
    @DisplayName("a weekly meeting books one occurrence a week, all in the same room")
    void weeklyOccurrences() {
        MeetingSeries series = scheduler.bookRecurring(standUp(0), FOUR_WEEKS);

        List<TimeSlot> slots = series.occurrences().stream().map(Meeting::slot).toList();
        assertEquals(List.of(slot(0), slot(7), slot(14), slot(21)), slots);
        assertEquals(Set.of("Huddle"), Set.copyOf(series.occurrences().stream().map(Meeting::roomId).toList()));
    }

    @Test
    @DisplayName("occurrences get meeting ids in date order, and the first series gets the id S1")
    void seriesAndMeetingIds() {
        scheduler.book(request("Design review", slot(0), "Fay", "Gus"));

        MeetingSeries series = scheduler.bookRecurring(standUp(0), FOUR_WEEKS);

        assertEquals("S1", series.id());
        assertEquals(List.of("M2", "M3", "M4", "M5"), series.occurrences().stream().map(Meeting::id).toList());
    }

    @Test
    @DisplayName("a series goes to a bigger room when the smallest one is busy on one of its dates")
    void biggerRoomWhenOneDateIsTaken() {
        scheduler.book(request("Offsite prep", slot(14), "Fay", "Gus", "Hal"));

        MeetingSeries series = scheduler.bookRecurring(standUp(0), FOUR_WEEKS);

        assertEquals(Set.of("Board"), Set.copyOf(series.occurrences().stream().map(Meeting::roomId).toList()));
    }

    @Test
    @DisplayName("a series that clashes on one date is refused as a whole, and nothing is booked")
    void allOrNothing() {
        scheduler.book(request("Offsite prep", slot(14), "Fay", "Gus", "Hal"));
        scheduler.book(request("Board meeting", slot(14), "Ivy", "Jon", "Kai"));

        assertThrows(NoRoomAvailableException.class, () -> scheduler.bookRecurring(standUp(0), FOUR_WEEKS));
        assertEquals(List.of(), scheduler.meetingsOf("Ana"));
        assertEquals(1, scheduler.meetingsIn("Huddle").size());
    }

    @Test
    @DisplayName("cancelling a series frees every occurrence")
    void cancelSeries() {
        MeetingSeries series = scheduler.bookRecurring(standUp(0), FOUR_WEEKS);

        scheduler.cancelSeries(series.id());

        assertEquals(List.of(), scheduler.meetingsOf("Ana"));
        assertEquals(List.of(), scheduler.meetingsIn("Huddle"));
    }

    private static MeetingRequest standUp(int daysAfterMonday) {
        return request("Stand-up", slot(daysAfterMonday), "Ana", "Ben", "Chen", "Dev");
    }

    private static MeetingRequest request(String title, TimeSlot slot, String... people) {
        return new MeetingRequest(title, Set.of(people), slot);
    }

    /** 11:00 to 11:15 on the day that is daysAfterMonday days after Monday 2 March 2026. */
    private static TimeSlot slot(int daysAfterMonday) {
        LocalDate day = MONDAY.plusDays(daysAfterMonday);
        return new TimeSlot(day.atTime(11, 0), day.atTime(11, 15));
    }
}

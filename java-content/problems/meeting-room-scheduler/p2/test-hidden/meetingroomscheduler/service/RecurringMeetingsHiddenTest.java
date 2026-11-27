package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.exception.SeriesNotFoundException;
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

@DisplayName("MeetingScheduler, part 2, hidden cases")
class RecurringMeetingsHiddenTest {
    private static final LocalDate MONDAY = LocalDate.of(2026, 3, 2);

    private final MeetingScheduler scheduler = new MeetingScheduler(
            List.of(new Room("Focus", 2), new Room("Huddle", 4)), new SmallestFitSelector());

    @Test
    @DisplayName("a daily series books consecutive days at the same time")
    void dailySeries() {
        MeetingSeries series = scheduler.bookRecurring(
                request("Check-in", slot(0, 9, 0, 9, 15), "Ana", "Eve"), new Recurrence(Frequency.DAILY, 3));

        assertEquals(List.of(slot(0, 9, 0, 9, 15), slot(1, 9, 0, 9, 15), slot(2, 9, 0, 9, 15)),
                series.occurrences().stream().map(Meeting::slot).toList());
        assertEquals("Check-in", series.occurrences().get(2).title());
        assertEquals(Set.of("Ana", "Eve"), series.occurrences().get(2).attendees());
    }

    @Test
    @DisplayName("a series refused for a busy attendee changes nothing and uses no meeting or series id")
    void refusedSeriesLeavesNoTrace() {
        scheduler.book(request("1:1", slot(2, 9, 0, 9, 30), "Ana", "Dev"));

        assertThrows(AttendeeBusyException.class, () -> scheduler.bookRecurring(
                request("Check-in", slot(0, 9, 0, 9, 15), "Ana", "Eve"), new Recurrence(Frequency.DAILY, 3)));
        MeetingSeries next = scheduler.bookRecurring(
                request("Check-in", slot(0, 8, 0, 8, 15), "Ana", "Eve"), new Recurrence(Frequency.DAILY, 3));

        assertEquals("S1", next.id());
        assertEquals("M2", next.occurrences().get(0).id());
        assertEquals(next.occurrences(), scheduler.meetingsOf("Eve"));
    }

    @Test
    @DisplayName("a recurrence of one books a single meeting in a series")
    void seriesOfOne() {
        MeetingSeries series = scheduler.bookRecurring(
                request("Kick-off", slot(0, 10, 0, 11, 0), "Ana", "Ben", "Chen"), new Recurrence(Frequency.WEEKLY, 1));

        assertEquals(1, series.occurrences().size());
        assertEquals("Huddle", series.occurrences().get(0).roomId());
    }

    @Test
    @DisplayName("cancelling one occurrence keeps the rest of the series, and cancelling the series skips it")
    void cancelOneOccurrenceThenTheSeries() {
        MeetingSeries series = scheduler.bookRecurring(
                request("Check-in", slot(0, 9, 0, 9, 15), "Ana", "Eve"), new Recurrence(Frequency.DAILY, 3));
        Meeting middle = series.occurrences().get(1);

        scheduler.cancel(middle.id());
        assertEquals(2, scheduler.meetingsOf("Ana").size());
        scheduler.cancelSeries(series.id());

        assertEquals(List.of(), scheduler.meetingsOf("Ana"));
        assertEquals(List.of(), scheduler.meetingsIn("Focus"));
    }

    @Test
    @DisplayName("cancelling an unknown or already cancelled series throws SeriesNotFoundException")
    void cancelUnknownSeries() {
        MeetingSeries series = scheduler.bookRecurring(
                request("Check-in", slot(0, 9, 0, 9, 15), "Ana", "Eve"), new Recurrence(Frequency.DAILY, 2));
        scheduler.cancelSeries(series.id());

        assertThrows(SeriesNotFoundException.class, () -> scheduler.cancelSeries(series.id()));
        assertThrows(SeriesNotFoundException.class, () -> scheduler.cancelSeries("S99"));
    }

    @Test
    @DisplayName("a one-off booking cannot take a room or a person from an occurrence")
    void occurrencesBlockOneOffs() {
        scheduler.bookRecurring(request("Stand-up", slot(0, 9, 0, 9, 15), "Ana", "Ben", "Chen", "Dev"),
                new Recurrence(Frequency.WEEKLY, 3));

        assertThrows(AttendeeBusyException.class, () -> scheduler.book(request("1:1", slot(14, 9, 0, 9, 30), "Ana", "Eve")));
        assertThrows(NoRoomAvailableException.class,
                () -> scheduler.book(request("Interview", slot(7, 9, 10, 9, 40), "Fay", "Gus", "Hal")));
    }

    @Test
    @DisplayName("a series with more people than any room seats is refused")
    void seriesTooBig() {
        assertThrows(NoRoomAvailableException.class, () -> scheduler.bookRecurring(
                request("All hands", slot(0, 9, 0, 10, 0), "Ana", "Ben", "Chen", "Dev", "Eve"),
                new Recurrence(Frequency.WEEKLY, 2)));
    }

    @Test
    @DisplayName("a daily meeting longer than a day is rejected before anything is booked")
    void overlappingOccurrencesRejected() {
        TimeSlot twoDays = new TimeSlot(MONDAY.atTime(9, 0), MONDAY.plusDays(2).atTime(9, 0));

        assertThrows(IllegalArgumentException.class, () -> scheduler.bookRecurring(
                new MeetingRequest("Hackathon", Set.of("Ana"), twoDays), new Recurrence(Frequency.DAILY, 2)));
        assertEquals(List.of(), scheduler.meetingsOf("Ana"));
    }

    private static MeetingRequest request(String title, TimeSlot slot, String... people) {
        return new MeetingRequest(title, Set.of(people), slot);
    }

    private static TimeSlot slot(int daysAfterMonday, int startHour, int startMinute, int endHour, int endMinute) {
        LocalDate day = MONDAY.plusDays(daysAfterMonday);
        return new TimeSlot(day.atTime(startHour, startMinute), day.atTime(endHour, endMinute));
    }
}

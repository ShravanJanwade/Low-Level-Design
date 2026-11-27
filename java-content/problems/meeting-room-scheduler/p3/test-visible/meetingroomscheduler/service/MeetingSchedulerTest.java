package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.SmallestFitSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MeetingScheduler, part 1")
class MeetingSchedulerTest {
    private final MeetingScheduler scheduler = new MeetingScheduler(
            List.of(new Room("Focus", 2), new Room("Huddle", 4), new Room("Board", 10)), new SmallestFitSelector());

    @Test
    @DisplayName("a meeting gets the smallest free room that seats everyone")
    void smallestRoomThatFits() {
        Meeting meeting = scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        assertEquals("Huddle", meeting.roomId());
        assertEquals(slot(9, 0, 10, 0), meeting.slot());
        assertEquals(Set.of("Ana", "Ben", "Chen"), meeting.attendees());
    }

    @Test
    @DisplayName("meeting ids are M1, M2 and so on")
    void meetingIds() {
        Meeting first = scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben"));
        Meeting second = scheduler.book(request("Sales sync", slot(9, 0, 10, 0), "Dev", "Eve"));

        assertEquals("M1", first.id());
        assertEquals("M2", second.id());
    }

    @Test
    @DisplayName("a meeting that overlaps a booked one goes to the next smallest free room")
    void overlapMovesToTheNextRoom() {
        scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        Meeting planning = scheduler.book(request("Planning", slot(9, 30, 10, 30), "Fay", "Gus", "Hal"));

        assertEquals("Board", planning.roomId());
    }

    @Test
    @DisplayName("back-to-back meetings share a room, because a slot does not include its end")
    void backToBackMeetingsShareARoom() {
        scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        Meeting retro = scheduler.book(request("Retro", slot(10, 0, 11, 0), "Ana", "Ben", "Chen"));

        assertEquals("Huddle", retro.roomId());
    }

    @Test
    @DisplayName("a booking is refused when every room that seats everyone is busy")
    void refusedWhenEveryFittingRoomIsBusy() {
        scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));
        scheduler.book(request("Planning", slot(9, 0, 10, 0), "Fay", "Gus", "Hal"));

        assertThrows(NoRoomAvailableException.class,
                () -> scheduler.book(request("Interview", slot(9, 15, 9, 45), "Ivy", "Jon", "Kai")));
    }

    @Test
    @DisplayName("a person cannot be booked into two meetings at once")
    void personCannotBeInTwoMeetings() {
        scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        assertThrows(AttendeeBusyException.class,
                () -> scheduler.book(request("1:1", slot(9, 30, 10, 0), "Ana", "Dev")));
    }

    @Test
    @DisplayName("cancelling a meeting frees its room and its attendees")
    void cancelFreesRoomAndPeople() {
        Meeting review = scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        scheduler.cancel(review.id());
        Meeting again = scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        assertEquals("Huddle", again.roomId());
        assertEquals(List.of(again), scheduler.meetingsOf("Ana"));
    }

    @Test
    @DisplayName("meetingsIn lists a room's meetings by start time")
    void meetingsInStartOrder() {
        Meeting late = scheduler.book(request("Retro", slot(11, 0, 12, 0), "Ana", "Ben", "Chen"));
        Meeting early = scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        assertEquals(List.of(early, late), scheduler.meetingsIn("Huddle"));
    }

    private static MeetingRequest request(String title, TimeSlot slot, String... people) {
        return new MeetingRequest(title, Set.of(people), slot);
    }

    private static TimeSlot slot(int startHour, int startMinute, int endHour, int endMinute) {
        return new TimeSlot(monday(startHour, startMinute), monday(endHour, endMinute));
    }

    private static LocalDateTime monday(int hour, int minute) {
        return LocalDateTime.of(2026, 3, 2, hour, minute);
    }
}

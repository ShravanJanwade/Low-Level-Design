package meetingroomscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.exception.MeetingNotFoundException;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.RoomSelector;
import meetingroomscheduler.strategy.SmallestFitSelector;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MeetingScheduler, part 1, hidden cases")
class MeetingSchedulerHiddenTest {
    private static final Room HUDDLE = new Room("Huddle", 4);

    /** One room, so any clash in it shows up as NoRoomAvailableException. */
    private final MeetingScheduler oneRoom = new MeetingScheduler(List.of(HUDDLE), new SmallestFitSelector());

    @Test
    @DisplayName("a refused booking changes nothing and uses no meeting id")
    void refusalLeavesNoTrace() {
        oneRoom.book(request("Design review", slot(9, 0, 10, 0), "Ana"));

        assertThrows(NoRoomAvailableException.class, () -> oneRoom.book(request("Planning", slot(9, 30, 10, 30), "Fay")));
        Meeting next = oneRoom.book(request("Retro", slot(10, 30, 11, 0), "Fay"));

        assertEquals("M2", next.id());
        assertEquals(List.of(), oneRoom.meetingsOf("Gus"));
        assertEquals(1, oneRoom.meetingsOf("Fay").size());
    }

    @Test
    @DisplayName("a meeting that starts during a booked one clashes with it")
    void startsDuringABookedMeeting() {
        oneRoom.book(request("Design review", slot(9, 0, 10, 0), "Ana"));

        assertThrows(NoRoomAvailableException.class, () -> oneRoom.book(request("Planning", slot(9, 59, 10, 30), "Fay")));
    }

    @Test
    @DisplayName("a meeting that ends during a booked one clashes with it")
    void endsDuringABookedMeeting() {
        oneRoom.book(request("Retro", slot(10, 0, 11, 0), "Ana"));

        assertThrows(NoRoomAvailableException.class, () -> oneRoom.book(request("Planning", slot(9, 30, 10, 1), "Fay")));
    }

    @Test
    @DisplayName("a meeting that covers a booked one clashes with it")
    void coversABookedMeeting() {
        oneRoom.book(request("Stand-up", slot(9, 30, 9, 45), "Ana"));

        assertThrows(NoRoomAvailableException.class, () -> oneRoom.book(request("Planning", slot(9, 0, 10, 0), "Fay")));
    }

    @Test
    @DisplayName("two meetings that start at the same moment clash")
    void sameStartClashes() {
        oneRoom.book(request("Design review", slot(9, 0, 9, 30), "Ana"));

        assertThrows(NoRoomAvailableException.class, () -> oneRoom.book(request("Planning", slot(9, 0, 10, 0), "Fay")));
    }

    @Test
    @DisplayName("a meeting that ends exactly when a booked one starts does not clash")
    void endsWhenTheNextStarts() {
        oneRoom.book(request("Design review", slot(9, 0, 10, 0), "Ana"));

        Meeting early = oneRoom.book(request("Breakfast", slot(8, 0, 9, 0), "Ana"));

        assertEquals("Huddle", early.roomId());
        assertEquals(List.of(early.id(), "M1"), oneRoom.meetingsIn("Huddle").stream().map(Meeting::id).toList());
    }

    @Test
    @DisplayName("a meeting with more people than any room seats is refused")
    void tooManyPeople() {
        assertThrows(NoRoomAvailableException.class,
                () -> oneRoom.book(request("All hands", slot(9, 0, 10, 0), "Ana", "Ben", "Chen", "Dev", "Eve")));
    }

    @Test
    @DisplayName("a busy attendee is reported before a busy room")
    void attendeeClashComesFirst() {
        oneRoom.book(request("Design review", slot(9, 0, 10, 0), "Ana"));

        assertThrows(AttendeeBusyException.class, () -> oneRoom.book(request("1:1", slot(9, 0, 10, 0), "Ana", "Dev")));
    }

    @Test
    @DisplayName("cancelling an unknown or already cancelled meeting throws MeetingNotFoundException")
    void cancelUnknownMeeting() {
        Meeting review = oneRoom.book(request("Design review", slot(9, 0, 10, 0), "Ana"));
        oneRoom.cancel(review.id());

        assertThrows(MeetingNotFoundException.class, () -> oneRoom.cancel(review.id()));
        assertThrows(MeetingNotFoundException.class, () -> oneRoom.cancel("M99"));
    }

    @Test
    @DisplayName("meetingsOf lists a person's meetings by start time, and is empty for someone with none")
    void meetingsOfAPerson() {
        MeetingScheduler scheduler = new MeetingScheduler(
                List.of(new Room("Focus", 2), HUDDLE), new SmallestFitSelector());
        Meeting late = scheduler.book(request("Retro", slot(11, 0, 12, 0), "Ana", "Ben", "Chen"));
        Meeting early = scheduler.book(request("1:1", slot(9, 0, 9, 30), "Ana", "Dev"));

        assertEquals(List.of(early, late), scheduler.meetingsOf("Ana"));
        assertEquals(List.of(), scheduler.meetingsOf("Zoe"));
    }

    @Test
    @DisplayName("meetingsIn rejects a room the scheduler does not have")
    void unknownRoom() {
        assertThrows(IllegalArgumentException.class, () -> oneRoom.meetingsIn("Attic"));
    }

    @Test
    @DisplayName("the scheduler needs at least one room, and room ids must be unique")
    void constructorChecks() {
        SmallestFitSelector selector = new SmallestFitSelector();

        assertThrows(IllegalArgumentException.class, () -> new MeetingScheduler(List.of(), selector));
        assertThrows(IllegalArgumentException.class,
                () -> new MeetingScheduler(List.of(HUDDLE, new Room("Huddle", 8)), selector));
        assertThrows(NullPointerException.class, () -> new MeetingScheduler(List.of(HUDDLE), null));
    }

    @Test
    @DisplayName("the selector sees only the rooms that are free for the whole meeting, in the order given")
    void selectorSeesFreeRooms() {
        List<List<Room>> seen = new ArrayList<>();
        RoomSelector recording = (free, headcount) -> {
            seen.add(free);
            return new SmallestFitSelector().choose(free, headcount);
        };
        Room focus = new Room("Focus", 2);
        Room board = new Room("Board", 10);
        MeetingScheduler scheduler = new MeetingScheduler(List.of(focus, HUDDLE, board), recording);
        scheduler.book(request("Design review", slot(9, 0, 10, 0), "Ana", "Ben", "Chen"));

        scheduler.book(request("Planning", slot(9, 30, 10, 30), "Fay"));

        assertEquals(List.of(focus, board), seen.get(1));
    }

    @Test
    @DisplayName("the scheduler rejects a selector's choice that is busy or too small")
    void checksTheSelectorsChoice() {
        Room focus = new Room("Focus", 2);
        MeetingScheduler busyChoice = new MeetingScheduler(List.of(focus, HUDDLE), (free, headcount) -> Optional.of(HUDDLE));
        busyChoice.book(request("Design review", slot(9, 0, 10, 0), "Ana"));
        MeetingScheduler smallChoice = new MeetingScheduler(List.of(focus, HUDDLE), (free, headcount) -> Optional.of(focus));

        assertThrows(IllegalStateException.class, () -> busyChoice.book(request("Planning", slot(9, 0, 10, 0), "Fay")));
        assertThrows(IllegalStateException.class,
                () -> smallChoice.book(request("Planning", slot(9, 0, 10, 0), "Fay", "Gus", "Hal")));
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

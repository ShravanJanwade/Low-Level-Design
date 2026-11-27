package meetingroomscheduler.service;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.exception.MeetingNotFoundException;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.MeetingSeries;
import meetingroomscheduler.model.Recurrence;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.strategy.RoomSelector;

/**
 * Books meetings into rooms without clashes: no room and no person is ever in two meetings at
 * once, and the room selector chooses among the rooms that are free.
 */
public final class MeetingScheduler {
    private final List<Room> rooms;
    private final RoomSelector selector;
    private final Bookings bookings;
    private long nextMeetingNumber = 1;

    public MeetingScheduler(List<Room> rooms, RoomSelector selector) {
        this.rooms = checkedRooms(rooms);
        this.selector = Objects.requireNonNull(selector, "selector");
        this.bookings = new Bookings(this.rooms);
    }

    /** Books the request into the room the selector picks among the free ones. */
    public Meeting book(MeetingRequest request) {
        Objects.requireNonNull(request, "request");
        checkAttendeesFree(request);
        Room room = chooseRoom(request);
        Meeting meeting = new Meeting(
                "M" + nextMeetingNumber++, room.id(), request.title(), request.attendees(), request.slot());
        bookings.add(meeting);
        return meeting;
    }

    /** Books every occurrence of a recurring meeting into one room, or none of them. */
    public MeetingSeries bookRecurring(MeetingRequest first, Recurrence recurrence) {
        throw new UnsupportedOperationException(
                "Part 2: check every occurrence, find one room free for all of them, then book them all");
    }

    /** Cancels every occurrence of the series that is still booked. */
    public void cancelSeries(String seriesId) {
        throw new UnsupportedOperationException("Part 2: cancel the series' occurrences that are still booked");
    }

    /** Cancels a booked meeting, which frees its room and its attendees. */
    public void cancel(String meetingId) {
        Objects.requireNonNull(meetingId, "meetingId");
        Meeting meeting = bookings.meeting(meetingId).orElseThrow(() -> new MeetingNotFoundException(meetingId));
        bookings.remove(meeting);
    }

    /** The room's meetings, earliest first. */
    public List<Meeting> meetingsIn(String roomId) {
        return bookings.room(Objects.requireNonNull(roomId, "roomId")).meetings();
    }

    /** The meetings a person attends, earliest first; empty for someone who has none. */
    public List<Meeting> meetingsOf(String person) {
        return bookings.person(Objects.requireNonNull(person, "person")).map(Agenda::meetings).orElse(List.of());
    }

    private void checkAttendeesFree(MeetingRequest request) {
        for (String person : request.attendees()) {
            Optional<Meeting> clash = bookings.person(person).flatMap(agenda -> agenda.clashWith(request.slot()));
            if (clash.isPresent()) {
                throw new AttendeeBusyException(person, clash.get());
            }
        }
    }

    /** Lists the rooms free for the whole slot, asks the selector, and checks its answer. */
    private Room chooseRoom(MeetingRequest request) {
        List<Room> free = rooms.stream()
                .filter(room -> bookings.room(room.id()).isFree(request.slot()))
                .toList();
        Room room = selector.choose(free, request.headcount())
                .orElseThrow(() -> new NoRoomAvailableException(
                        "No free room seats " + request.headcount() + " people at " + request.slot()));
        if (!free.contains(room) || room.capacity() < request.headcount()) {
            throw new IllegalStateException("The selector chose " + room.id() + ", which is busy or too small");
        }
        return room;
    }

    private static List<Room> checkedRooms(List<Room> rooms) {
        List<Room> copy = List.copyOf(Objects.requireNonNull(rooms, "rooms"));
        if (copy.isEmpty()) {
            throw new IllegalArgumentException("A scheduler needs at least one room");
        }
        Set<String> ids = new HashSet<>();
        for (Room room : copy) {
            if (!ids.add(room.id())) {
                throw new IllegalArgumentException("Room " + room.id() + " is listed twice");
            }
        }
        return copy;
    }
}

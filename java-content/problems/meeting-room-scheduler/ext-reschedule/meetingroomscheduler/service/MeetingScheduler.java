package meetingroomscheduler.service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import meetingroomscheduler.exception.AttendeeBusyException;
import meetingroomscheduler.exception.MeetingNotFoundException;
import meetingroomscheduler.exception.NoRoomAvailableException;
import meetingroomscheduler.exception.SeriesNotFoundException;
import meetingroomscheduler.model.Meeting;
import meetingroomscheduler.model.MeetingRequest;
import meetingroomscheduler.model.MeetingSeries;
import meetingroomscheduler.model.Recurrence;
import meetingroomscheduler.model.Room;
import meetingroomscheduler.model.TimeSlot;
import meetingroomscheduler.strategy.RoomSelector;

/**
 * Books meetings into rooms without clashes: no room and no person is ever in two meetings at
 * once, and the room selector chooses among the rooms that are free.
 */
public final class MeetingScheduler {
    private final List<Room> rooms;
    private final RoomSelector selector;
    private final Bookings bookings;
    private final Map<String, List<String>> occurrenceIdsBySeries = new HashMap<>();
    private long nextMeetingNumber = 1;
    private long nextSeriesNumber = 1;

    public MeetingScheduler(List<Room> rooms, RoomSelector selector) {
        this.rooms = checkedRooms(rooms);
        this.selector = Objects.requireNonNull(selector, "selector");
        this.bookings = new Bookings(this.rooms);
    }

    /** Books the request into the room the selector picks among the free ones. */
    public Meeting book(MeetingRequest request) {
        Objects.requireNonNull(request, "request");
        return placeAll(List.of(request)).get(0);
    }

    /** Books every occurrence of a recurring meeting into one room, or none of them. */
    public MeetingSeries bookRecurring(MeetingRequest first, Recurrence recurrence) {
        Objects.requireNonNull(first, "first");
        Objects.requireNonNull(recurrence, "recurrence");
        List<MeetingRequest> occurrences = recurrence.slotsFrom(first.slot()).stream().map(first::withSlot).toList();
        List<Meeting> booked = placeAll(occurrences);
        String seriesId = "S" + nextSeriesNumber++;
        occurrenceIdsBySeries.put(seriesId, booked.stream().map(Meeting::id).toList());
        return new MeetingSeries(seriesId, booked);
    }

    /** Cancels every occurrence of the series that is still booked. */
    public void cancelSeries(String seriesId) {
        Objects.requireNonNull(seriesId, "seriesId");
        List<String> occurrenceIds = occurrenceIdsBySeries.remove(seriesId);
        if (occurrenceIds == null) {
            throw new SeriesNotFoundException(seriesId);
        }
        occurrenceIds.forEach(id -> bookings.meeting(id).ifPresent(bookings::remove));
    }

    /** Cancels a booked meeting, which frees its room and its attendees. */
    public void cancel(String meetingId) {
        Objects.requireNonNull(meetingId, "meetingId");
        Meeting meeting = bookings.meeting(meetingId).orElseThrow(() -> new MeetingNotFoundException(meetingId));
        bookings.remove(meeting);
    }

    /**
     * Moves a booked meeting to a new time and keeps its id. The room may change; if the new time
     * cannot be booked, the meeting stays exactly where it was.
     */
    public Meeting reschedule(String meetingId, TimeSlot newSlot) {
        Objects.requireNonNull(meetingId, "meetingId");
        Objects.requireNonNull(newSlot, "newSlot");
        Meeting old = bookings.meeting(meetingId).orElseThrow(() -> new MeetingNotFoundException(meetingId));
        bookings.remove(old);
        try {
            MeetingRequest moved = new MeetingRequest(old.title(), old.attendees(), newSlot);
            checkAttendeesFree(moved);
            Room room = chooseRoom(List.of(moved));
            Meeting meeting = new Meeting(old.id(), room.id(), old.title(), old.attendees(), newSlot);
            bookings.add(meeting);
            return meeting;
        } catch (RuntimeException refused) {
            bookings.add(old);
            throw refused;
        }
    }

    /** The room's meetings, earliest first. */
    public List<Meeting> meetingsIn(String roomId) {
        return bookings.room(Objects.requireNonNull(roomId, "roomId")).meetings();
    }

    /** The meetings a person attends, earliest first; empty for someone who has none. */
    public List<Meeting> meetingsOf(String person) {
        return bookings.person(Objects.requireNonNull(person, "person")).map(Agenda::meetings).orElse(List.of());
    }

    /**
     * The earliest slot of the given length inside the window when every person is free and a
     * room that seats them all is free, or empty when there is none.
     */
    public Optional<TimeSlot> findEarliestSlot(Set<String> people, Duration length, TimeSlot window) {
        Objects.requireNonNull(people, "people");
        Objects.requireNonNull(length, "length");
        Objects.requireNonNull(window, "window");
        if (people.isEmpty() || people.stream().anyMatch(name -> name == null || name.isBlank())) {
            throw new IllegalArgumentException("Name at least one person, and no blank names: " + people);
        }
        if (length.isZero() || length.isNegative()) {
            throw new IllegalArgumentException("A meeting must last longer than zero, got " + length);
        }
        List<Agenda> busy = people.stream().flatMap(name -> bookings.person(name).stream()).toList();
        List<Agenda> bigEnough = rooms.stream()
                .filter(room -> room.capacity() >= people.size())
                .map(room -> bookings.room(room.id()))
                .toList();
        return new SlotFinder(busy, bigEnough).earliest(length, window);
    }

    /** Books all the requests into one room, or none: every check runs before anything changes. */
    private List<Meeting> placeAll(List<MeetingRequest> requests) {
        requests.forEach(this::checkAttendeesFree);
        Room room = chooseRoom(requests);
        List<Meeting> booked = new ArrayList<>();
        for (MeetingRequest request : requests) {
            Meeting meeting = new Meeting(
                    "M" + nextMeetingNumber++, room.id(), request.title(), request.attendees(), request.slot());
            bookings.add(meeting);
            booked.add(meeting);
        }
        return List.copyOf(booked);
    }

    private void checkAttendeesFree(MeetingRequest request) {
        for (String person : request.attendees()) {
            Optional<Meeting> clash = bookings.person(person).flatMap(agenda -> agenda.clashWith(request.slot()));
            if (clash.isPresent()) {
                throw new AttendeeBusyException(person, clash.get());
            }
        }
    }

    /** Lists the rooms free at every requested time, asks the selector, and checks its answer. */
    private Room chooseRoom(List<MeetingRequest> requests) {
        MeetingRequest first = requests.get(0);
        List<Room> free = rooms.stream()
                .filter(room -> requests.stream().allMatch(r -> bookings.room(room.id()).isFree(r.slot())))
                .toList();
        Room room = selector.choose(free, first.headcount())
                .orElseThrow(() -> new NoRoomAvailableException(requests.size() == 1
                        ? "No free room seats " + first.headcount() + " people at " + first.slot()
                        : "No room seats " + first.headcount() + " people and is free at all "
                                + requests.size() + " times from " + first.slot()));
        if (!free.contains(room) || room.capacity() < first.headcount()) {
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
